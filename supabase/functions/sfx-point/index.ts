// Suprema Future X · motore dei Point (X-DISK, Alison dei Point, Suprema Academy Utenti, Dati ricevuti dai Point)
// Gira su Supabase, quindi funziona senza dover pubblicare nuove versioni dello script Google.
// La X-BOX resta protetta: ogni azione del CEO viene verificata con la sessione della X-BOX (motore Google).
const SB = Deno.env.get("SUPABASE_URL")!;
const KEY = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!;
const GAS = "https://script.google.com/macros/s/AKfycbz5EzVDvJ_C7zhfxtm5I4oq3gTw3pn45pSwalxBHLBzts59oFbLy-RXuryUaCYQ0vk5wQ/exec";
const TALLY_SECRET = Deno.env.get("TALLY_SIGNING_SECRET") || "";
const ORIGINI = ["https://supremafuturex.com", "https://www.supremafuturex.com", "http://localhost:8765"];

type J = Record<string, any>;
class Err extends Error {}

async function db(method: string, path: string, body?: unknown, prefer?: string): Promise<any> {
  const h: Record<string, string> = { apikey: KEY, Authorization: "Bearer " + KEY };
  if (body !== undefined) h["Content-Type"] = "application/json";
  if (prefer) h["Prefer"] = prefer;
  const r = await fetch(SB + "/rest/v1/" + path, { method, headers: h, body: body === undefined ? undefined : JSON.stringify(body) });
  const t = await r.text();
  if (r.status >= 300) throw new Error("Database " + r.status + ": " + t.slice(0, 200));
  return t ? JSON.parse(t) : null;
}
const enc = encodeURIComponent;
const slug = (s: unknown) => String(s || "").toLowerCase().normalize("NFD").replace(/[̀-ͯ]/g, "").replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "").slice(0, 40);
const oggi = () => new Date().toLocaleDateString("sv-SE", { timeZone: "Europe/Rome" });
const fraGiorni = (n: number) => new Date(Date.now() + n * 864e5).toLocaleDateString("sv-SE", { timeZone: "Europe/Rome" });
const iso = (msFa: number) => new Date(Date.now() - msFa).toISOString();
const uuid = () => crypto.randomUUID().replace(/-/g, "");
async function sha256(s: string) { const d = await crypto.subtle.digest("SHA-256", new TextEncoder().encode(s)); return [...new Uint8Array(d)].map((b) => b.toString(16).padStart(2, "0")).join(""); }
async function impostazione(k: string) { const r = (await db("GET", "impostazioni?select=valore&chiave=eq." + enc(k)))[0]; return r ? r.valore : null; }
async function evento(pointId: string, tipo: string, dettaglio?: J) { try { await db("POST", "point_eventi", [{ point_id: pointId, tipo, dettaglio: dettaglio || null }], "return=minimal"); } catch (_) { /* non blocca */ } }
async function avvisaCeo(testo: string) { try { await db("POST", "notifiche_coda", [{ testo }], "return=minimal"); } catch (_) { /* */ } }
const escTg = (s: unknown) => String(s ?? "").replace(/[&<>]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;" } as J)[c]);

/* ---------------- voci, pacchetti, academy ---------------- */
const VOCI = ["messaggi", "academy", "obiettivi", "contatti", "materiali", "pagina", "alison", "classe"];
const METRICHE: J = { contatti: "Contatti ricevuti", crm: "Aggiornamenti nel CRM", iscritti: "Contatti segnati «iscritto»", conferenze: "Prenotazioni alla conferenza", accessi: "Accessi alla X-DISK", manuale: "Lo segna il corsista" };
const TIPI: J = { CONFERENZA_GRATUITA: "Conferenza", CONFERENZA: "Conferenza", NEWSLETTER: "Newsletter", FEEDBACK: "Feedback", PROVA_GRATUITA: "Prova gratuita", CORSO_ACADEMY: "Corso Academy", PROMO_ECOMMERCE: "Promo e-commerce", GOLD_CARD_FEDELTA: "Gold Card" };
const STATI = ["nuovo", "da_chiamare", "chiamato", "interessato", "non_interessato", "iscritto"];
async function pacchetti(): Promise<J> { return (await impostazione("academy_pacchetti")) || { tutto: { nome: "Tutto aperto", voci: VOCI } }; }
async function vociDaPacchetto(k: string) { const P = await pacchetti(); const p = P[k] || P.tutto || { voci: VOCI }; const v: J = {}; (p.voci || []).forEach((x: string) => v[x] = { on: true }); return v; }
function vociAttive(l: J): J {
  const v = l.voci || {}, g = oggi(), out: J = {};
  VOCI.forEach((k) => { const x = v[k]; out[k] = !!(x && x.on && (!x.da || x.da <= g) && (!x.a || x.a >= g)); });
  if (l.stato_percorso === "sospeso") VOCI.forEach((k) => out[k] = k === "messaggi");
  if (l.stato_percorso === "chiuso") VOCI.forEach((k) => out[k] = false);
  return out;
}
const COL_L = "id,nome,nome_point,stato,corsista_id,alison_num,pacchetto,voci,classe_id,stato_percorso,xdisk_hash,xdisk_ultimo_accesso,anthropic_key,anthropic_attiva_il,alison_istruzioni,titolo,bio,storia,foto_url,video_url,luxury_url,vetrina_url,email_lavoro,classroom_il,citta,whatsapp,email_pubblica,social,frase,orari,eventi,creato_il,nota_ceo,ruolo,abbonamento,passi,passi_fatti,crm_chiave_hash,crm_chiave_il,meta_conto,meta_pagina,meta_ok_il";
async function leader(id: string): Promise<J | null> { return (await db("GET", "leader?select=" + COL_L + "&id=eq." + enc(slug(id))))[0] || null; }
function perPoint(el: J, l: J) {
  const d = el.destinatari || {};
  return !!(d.tutti || (d.point || []).includes(l.id) || (l.classe_id && (d.classi || []).map(Number).includes(Number(l.classe_id))) || (d.pacchetti || []).includes(l.pacchetto || "tutto"));
}
async function calcolaAcademy(L: J[]): Promise<J> {
  if (!L.length) return {};
  const f = L.length === 1 ? "&point_id=eq." + enc(L[0].id) : "";
  const da = iso(180 * 864e5);
  const [El, St, Ld, Ev] = await Promise.all([
    db("GET", "academy_elementi?select=*&attivo=is.true&order=creato_il.desc&limit=1000"),
    db("GET", "academy_stato?select=*" + f + "&limit=20000"),
    db("GET", "point_lead?select=point_id,tipo,stato,creato_il&creato_il=gte." + enc(da) + f + "&limit=20000"),
    db("GET", "point_eventi?select=point_id,tipo,il&tipo=in.(crm,xdisk_accesso)&il=gte." + enc(da) + f + "&limit=50000"),
  ]);
  const g = oggi(), tra7 = fraGiorni(7), out: J = {};
  for (const l of L) {
    const motivi: string[] = []; let liv = 0;
    const elementi = El.filter((e: J) => perPoint(e, l) && (!e.da || e.da <= g)).map((e: J) => {
      const s = St.find((x: J) => x.elemento_id === e.id && x.point_id === l.id) || {};
      const dal = (e.da || String(e.creato_il).slice(0, 10)) + "T00:00:00";
      let prog: number | null = null;
      if (e.tipo === "obiettivo" && e.metrica && e.metrica !== "manuale") {
        const ld = Ld.filter((x: J) => x.point_id === l.id && x.creato_il >= dal), ev = Ev.filter((x: J) => x.point_id === l.id && x.il >= dal);
        prog = e.metrica === "contatti" ? ld.length : e.metrica === "iscritti" ? ld.filter((x: J) => x.stato === "iscritto").length : e.metrica === "conferenze" ? ld.filter((x: J) => /CONFERENZA/.test(x.tipo)).length : e.metrica === "crm" ? ev.filter((x: J) => x.tipo === "crm").length : ev.filter((x: J) => x.tipo === "xdisk_accesso").length;
      }
      const fatto = !!s.fatto_il || (prog !== null && !!e.soglia && prog >= e.soglia);
      if (["compito", "obiettivo", "modulo", "scheda"].includes(e.tipo) && !fatto && e.scadenza) {
        if (e.scadenza < g) { liv = 2; motivi.push("scaduto: " + e.titolo); } else if (e.scadenza <= tra7) { liv = Math.max(liv, 1); motivi.push("scade il " + e.scadenza + ": " + e.titolo); }
      }
      return { id: e.id, tipo: e.tipo, titolo: e.titolo, testo: e.testo, url: e.url, metrica: e.metrica, soglia: e.soglia, da: e.da, scadenza: e.scadenza, kit: e.kit || null, ordine: e.ordine || 0, campi: e.campi || null, risposte: s.risposte || null, progresso: prog, fatto, fatto_il: s.fatto_il || null, aperto_il: s.aperto_il || null, aperture: s.aperture || 0, nota: s.nota || "", bloccato: false };
    }).sort((a: J, b: J) => (a.kit ? 0 : 1) - (b.kit ? 0 : 1) || String(a.kit || "").localeCompare(String(b.kit || "")) || a.ordine - b.ordine);
    // sequenza: dentro un kit ogni passo si apre quando è completato quello prima (gli obiettivi con numero non bloccano)
    const fermo: J = {};
    elementi.forEach((e: J) => {
      if (!e.kit) return;
      e.bloccato = !!fermo[e.kit]; e.passo = 0;
      const completo = ["compito", "modulo", "scheda"].includes(e.tipo) ? e.fatto : e.tipo === "obiettivo" ? true : !!e.aperto_il;
      if (!completo) fermo[e.kit] = true;
    });
    const nk: J = {}; elementi.forEach((e: J) => { if (e.kit) { nk[e.kit] = (nk[e.kit] || 0) + 1; e.passo = nk[e.kit]; } });
    elementi.forEach((e: J) => { if (e.kit) e.passi = nk[e.kit]; });
    const base = l.xdisk_ultimo_accesso || l.creato_il || new Date().toISOString();
    const gg = (Date.now() - new Date(base).getTime()) / 864e5;
    if (gg > 14) { liv = 2; motivi.push(l.xdisk_ultimo_accesso ? "non entra nella X-DISK da " + Math.floor(gg) + " giorni" : "non è mai entrato nella X-DISK"); }
    else if (gg > 7) { liv = Math.max(liv, 1); motivi.push("non entra nella X-DISK da " + Math.floor(gg) + " giorni"); }
    if (l.stato_percorso && l.stato_percorso !== "attivo") motivi.unshift("percorso " + l.stato_percorso);
    out[l.id] = { elementi, semaforo: ["verde", "giallo", "rosso"][liv], motivi };
  }
  return out;
}

/* ---------------- sessioni ---------------- */
async function sessioneXd(token: unknown): Promise<J> {
  const s = (await db("GET", "xdisk_sessioni?select=*&token=eq." + enc(String(token || "")) + "&scade=gt." + enc(new Date().toISOString())))[0];
  if (!s) throw new Err("Sessione X-DISK scaduta: tocca tre volte il logo per rientrare.");
  return { id: s.point_id, libero: s.libero, ceo: s.ceo, token: s.token };
}
/** Verifica la sessione della X-BOX chiedendo al motore Google (stessa password e PIN della X-BOX) */
async function ceo(sessionToken: unknown) {
  const t = String(sessionToken || "");
  if (t.length < 10) throw new Err("Sessione scaduta: accedi di nuovo.");
  const h = await sha256("xbox|" + t);
  const ok = (await db("GET", "ceo_sessioni_ok?select=hash&hash=eq." + h + "&scade=gt." + enc(new Date().toISOString())))[0];
  if (ok) return;
  const r = await fetch(GAS, { method: "POST", body: JSON.stringify({ action: "get_approvazioni", stato: "in_attesa", sessionToken: t }), redirect: "follow" });
  let j: J = {}; try { j = JSON.parse(await r.text()); } catch (_) { /* */ }
  if (j.status !== "success") throw new Err("Sessione scaduta: accedi di nuovo.");
  await db("POST", "ceo_sessioni_ok?on_conflict=hash", [{ hash: h, scade: new Date(Date.now() + 30 * 60e3).toISOString() }], "resolution=merge-duplicates,return=minimal");
}
async function hashPw(pw: string, sale: string) { return sale + "$" + await sha256(sale + "|" + pw + "|sfx-xdisk"); }
/** Voce nelle «Approvazioni CEO» della X-BOX (si vede anche nel Cruscotto di oggi) */
async function approvazioneXd(tipo: string, l: J, titolo: string, dettagli: string) {
  try { await db("POST", "approvazioni", [{ tipo, titolo: titolo.slice(0, 200), dettagli: dettagli.slice(0, 1000), origine: "X-DISK", riferimento: l.id, stato: "in_attesa" }], "return=minimal"); } catch (_) { /* non blocca */ }
}
const oraRoma = () => new Date().toLocaleString("it-IT", { timeZone: "Europe/Rome", day: "2-digit", month: "2-digit", hour: "2-digit", minute: "2-digit" });
const PW_REGOLA = "La password deve avere almeno 8 caratteri, con almeno una lettera maiuscola, una minuscola e un carattere speciale (per esempio ! ? @ # $ %).";
const pwForte = (p: string) => p.length >= 8 && /[A-Z]/.test(p) && /[a-z]/.test(p) && /[^A-Za-z0-9]/.test(p);
async function pwOk(pw: string, h: string) { const s = String(h || "").split("$")[0]; return !!s && (await hashPw(pw, s)) === h; }
const nascondi = (t: string, v: unknown) => {
  const s = String(v || ""); if (!s) return "";
  if (t === "nome") { const p = s.trim().split(/\s+/); return p[0] + (p[1] ? " " + p[1].charAt(0) + "." : ""); }
  if (t === "tel") { const d = s.replace(/\D/g, ""); return d.length > 4 ? d.slice(0, 3) + " ••• ••" + d.slice(-2) : "•••"; }
  const a = s.split("@"); return a.length === 2 ? a[0].charAt(0) + "•••@" + a[1] : "•••";
};
async function richiediVoce(s: J, voce: string) { if (s.ceo) return; const l = await leader(s.id); if (!l || !vociAttive(l)[voce]) throw new Err("Questa sezione non è attiva per il tuo Point."); }

/* ---------------- Alison (chiave del corsista) ---------------- */
async function claude(system: string, messaggi: J[], chiave: string) {
  const r = await fetch("https://api.anthropic.com/v1/messages", { method: "POST", headers: { "content-type": "application/json", "x-api-key": chiave, "anthropic-version": "2026-10-21" }, body: JSON.stringify({ model: "claude-haiku-5-5", max_tokens: 1500, system, messages: messaggi, output_config: { effort: "low" } }) });
  let j: J = {}; try { j = await r.json(); } catch (_) { /* */ }
  if (r.status >= 300) return { ok: false, errore: "Anthropic " + r.status + ": " + ((j.error && j.error.message) || "errore"), usage: {} as J };
  if (j.stop_reason === "refusal") return { ok: false, errore: "Alison non può rispondere a questa richiesta.", usage: j.usage || {} };
  return { ok: true, testo: (j.content || []).filter((c: J) => c.type === "text").map((c: J) => c.text).join("\n").trim(), usage: j.usage || {} };
}
async function addestramento(l: J, dove: string) {
  const nb = String(l.nome || "").split(/\s*(?:&|\se\s)\s*/).map((x) => x.trim().split(" ")[0]).filter(Boolean).join(" & ");
  const prezzi = await impostazione("prezzi");
  const base = dove === "xdisk"
    ? "Sei Alison, assistente IA di " + nb + " dentro la sua X-DISK, lo spazio di lavoro del suo Suprema Point di Suprema Future X. Aiuti " + nb + " a gestire i contatti arrivati dalla pagina: scrivere messaggi WhatsApp ed email cortesi, decidere chi richiamare, preparare la conferenza gratuita con il CEO, organizzare la settimana. Regole: mai pressioni, mai promesse di guadagno o di risultato, nessun premio o compenso legato ai contatti o alle iscrizioni di altre persone, rispetta chi dice no e non insistere. I dati delle persone servono solo per Suprema Future X. I corsi li tiene solo il CEO Giuliano Caratelli e si acquistano solo sul sito ufficiale."
    : "Sei Alison, assistente IA del Suprema Point di " + nb + " (Suprema Future X). Rispondi ai visitatori della pagina. Dichiari sempre di essere un'assistente IA. Il tuo obiettivo è spiegare in modo semplice cos'è Suprema Future X e invitare alla conferenza gratuita su Google Meet con " + nb + " e il CEO Giuliano Caratelli (pulsante «Aderisci alla conferenza» sulla pagina). Non chiedere dati personali in chat: per essere ricontattati ci sono i moduli della pagina. Non promettere guadagni o risultati. Nessun compenso è legato all'iscrizione di altre persone. Se chiedono di rimborsi, contratti, recesso o avvocati, rispondi che se ne occupa direttamente il CEO. Rispondi in modo breve (massimo 5 frasi), nella lingua di chi scrive.";
  const fatti = "\n\nCosa offre Suprema Future X (usa solo queste informazioni): Suprema Academy con percorsi tenuti dal vivo e one to one dal CEO: Prova gratuita 8 giorni, Suprema Base 40 giorni, Corso Gold 90 giorni (20 incontri one to one), Premium 120 giorni (30 incontri), Enterprise 150 giorni (50 incontri). Suprema Gold Card: personale, punti solo sugli acquisti personali, nessun bonus per inviti, punti non convertibili in denaro. Suprema E-commerce & Luxury Model e promozioni sul sito ufficiale supremafuturex.com. Pilastri: networking etico, community, formazione, crescita personale, leadership." + (prezzi ? "\nPrezzi ufficiali: " + JSON.stringify(prezzi) : "");
  return base + fatti + (l.alison_istruzioni ? "\n\nIstruzioni aggiuntive della Presidenza (hanno la precedenza): " + String(l.alison_istruzioni).slice(0, 4000) : "");
}
async function alison(b: J, dove: string) {
  const l = await leader(b.id);
  if (!l || (dove === "pagina" && l.stato !== "attiva")) return { status: "error", message: "Point non trovato" };
  if (!l.anthropic_key || !vociAttive(l).alison) return { status: "spenta", message: dove === "pagina" ? "Alison non è ancora attiva su questa pagina: prenota la conferenza gratuita per parlare con noi." : "Alison non è ancora attiva: segui i passaggi nella sezione «Alison»." };
  const msg = String(b.messaggio || "").trim().slice(0, dove === "xdisk" ? 3000 : 600);
  if (!msg) return { status: "error", message: "Scrivi una domanda." };
  const tipo = "alison_" + dove, oggiIso = new Date(oggi() + "T00:00:00+01:00").toISOString();
  const giorno = await db("GET", "point_eventi?select=id&point_id=eq." + enc(l.id) + "&tipo=eq." + tipo + "&il=gte." + enc(oggiIso) + "&limit=500");
  if (giorno.length >= (dove === "xdisk" ? 400 : 300)) return { status: "limite", message: "Alison oggi ha già risposto moltissime volte: riprova domani." };
  const vis = String(b.vis || "").slice(0, 40);
  if (dove === "pagina") {
    const ora = await db("GET", "point_eventi?select=id&point_id=eq." + enc(l.id) + "&tipo=eq.alison_pagina&il=gte." + enc(iso(3600e3)) + "&dettaglio->>vis=eq." + enc(vis) + "&limit=50");
    if (ora.length >= 12) return { status: "limite", message: "Hai fatto molte domande: per continuare prenota la conferenza gratuita." };
  }
  let storia = (Array.isArray(b.storia) ? b.storia : []).slice(-8).map((m: J) => ({ role: m.role === "assistant" ? "assistant" : "user", content: String(m.content || "").slice(0, 1500) })).filter((m: J) => m.content);
  while (storia.length && storia[0].role !== "user") storia.shift();
  const pul: J[] = []; storia.forEach((m: J) => { if (!pul.length || pul[pul.length - 1].role !== m.role) pul.push(m); });
  if (pul.length && pul[pul.length - 1].role === "user") pul.pop();
  let extra = "";
  if (dove === "xdisk") { const A = (await calcolaAcademy([l]))[l.id]; const ob = (A.elementi || []).filter((e: J) => (e.tipo === "compito" || e.tipo === "obiettivo") && !e.fatto); if (ob.length) extra = "\n\nCompiti e obiettivi aperti di questo Point (ricordali con gentilezza, senza pressioni, se utile): " + ob.map((e: J) => e.titolo + (e.scadenza ? " (entro il " + e.scadenza + ")" : "") + (e.soglia ? " · " + (e.progresso || 0) + "/" + e.soglia : "")).join("; "); }
  const out = await claude(await addestramento(l, dove) + extra, pul.concat([{ role: "user", content: msg }]), l.anthropic_key);
  const u = out.usage || {};
  await evento(l.id, tipo, { ok: out.ok, vis: dove === "pagina" ? vis : undefined, tin: u.input_tokens || 0, tout: u.output_tokens || 0, usd: Math.round(((u.input_tokens || 0) * 0.10 + (u.output_tokens || 0) * 0.50) / 1e6 * 1e5) / 1e5, errore: out.ok ? undefined : String(out.errore).slice(0, 200) });
  if (!out.ok) {
    if (/credit|billing|balance|401|403/i.test(String(out.errore))) await avvisaCeo("⚠️ <b>Alison-" + l.alison_num + "</b> (" + escTg(l.id) + ") ferma: " + escTg(String(out.errore).slice(0, 150)) + ". Il corsista deve ricaricare Anthropic.");
    return { status: "error", message: dove === "pagina" ? "Alison non può rispondere ora: prenota la conferenza gratuita per parlare con noi." : "Alison non risponde: " + out.errore + ". Controlla il credito nella console di Anthropic." };
  }
  return { status: "success", risposta: String(out.testo || "").slice(0, 3000) };
}

/* ---------------- X-DISK (corsista) ---------------- */
async function xdDati(s: J) {
  const l = await leader(s.id); if (!l) return { status: "error", message: "Point non trovato" };
  const v = vociAttive(l);
  const [lead, ev, mod, campagna, A, sch, att, ag] = await Promise.all([
    db("GET", "point_lead?select=*&point_id=eq." + enc(l.id) + "&order=creato_il.desc&limit=500"),
    db("GET", "point_eventi?select=tipo,il&point_id=eq." + enc(l.id) + "&il=gte." + enc(iso(30 * 864e5)) + "&limit=20000"),
    db("GET", "point_modifiche?select=id,campi,stato,creato_il,deciso_il&point_id=eq." + enc(l.id) + "&order=creato_il.desc&limit=20"),
    impostazione("campagna"), calcolaAcademy([l]),
    db("GET", "point_scheda?select=*&point_id=eq." + enc(l.id)),
    db("GET", "point_lead_attivita?select=id,lead_id,tipo,testo,chi,il&point_id=eq." + enc(l.id) + "&order=il.desc&limit=1000"),
    db("GET", "point_agenda?select=id,giorno,ora,titolo,nota,lead_id,fatto&point_id=eq." + enc(l.id) + "&giorno=gte." + enc(iso(60 * 864e5).slice(0, 10)) + "&order=giorno.asc,ora.asc.nullsfirst&limit=1000"),
  ]);
  const da7 = iso(7 * 864e5), conta = (t: string, da?: string) => ev.filter((e: J) => e.tipo === t && (!da || e.il >= da)).length;
  const msg = v.messaggi ? (await db("GET", "point_messaggi?select=id,da,testo,allegato,letto_il,creato_il&point_id=eq." + enc(l.id) + "&order=creato_il.desc&limit=100")).reverse() : [];
  let classe = null;
  if (v.classe && l.classe_id) {
    const c = (await db("GET", "academy_classi?select=id,nome,descrizione&id=eq." + Number(l.classe_id)))[0];
    if (c) classe = { nome: c.nome, descrizione: c.descrizione, compagni: (await db("GET", "leader?select=nome_point,nome&classe_id=eq." + Number(l.classe_id) + "&id=neq." + enc(l.id))).map((x: J) => x.nome_point || x.nome) };
  }
  const el = (A[l.id] || { elementi: [] }).elementi.map((e: J) => e.bloccato && !s.ceo ? { ...e, testo: null, url: null, campi: null } : e);
  const ca = campagna && campagna.attivo; const g = oggi();
  const cOk = ca && ca.attiva && (!ca.inizio || ca.inizio <= g) && (!ca.fine || ca.fine >= g);
  return { status: "success", libero: !!s.libero, ceo: !!s.ceo,
    academy: { voci: v, stato_percorso: l.stato_percorso || "attivo", messaggi: msg, nonLetti: msg.filter((m: J) => m.da === "ceo" && !m.letto_il).length,
      academy: v.academy ? el.filter((e: J) => e.kit || (e.tipo !== "compito" && e.tipo !== "obiettivo")) : [], obiettivi: v.obiettivi ? el.filter((e: J) => (e.tipo === "compito" || e.tipo === "obiettivo") && !e.bloccato) : [], classe, metriche: METRICHE },
    primi: { ruolo: l.ruolo || "corsista", abbonamento: l.abbonamento || null, passi: Array.isArray(l.passi) ? l.passi : null, fatti: l.passi_fatti || {},
      crm_collegato: !!l.crm_chiave_hash, crm_collegato_il: l.crm_chiave_il || null, email_lavoro: l.email_lavoro || null, classroom_il: l.classroom_il || null, classroom: (await classiClassroom())[l.ruolo || "corsista"] || null, sponsor: await sponsorPer(l.ruolo || "corsista"), meta: s.ceo || s.libero ? null : await metaDelPoint(l) },
    scheda: sch[0] || null, campiScheda: CAMPI_SCHEDA,
    point: { id: l.id, nome: l.nome, nome_point: l.nome_point || (l.nome + " Point"), stato: l.stato, titolo: l.titolo, bio: l.bio, storia: l.storia, foto_url: l.foto_url, video_url: l.video_url, luxury_url: l.luxury_url || null, vetrina_url: l.vetrina_url || null, citta: l.citta, whatsapp: l.whatsapp, email_pubblica: l.email_pubblica, social: l.social || {}, frase: l.frase, orari: l.orari, eventi: l.eventi },
    alison: { attiva: !!l.anthropic_key, fine_chiave: l.anthropic_key ? String(l.anthropic_key).slice(-4) : "", attiva_il: l.anthropic_attiva_il, risposte30: conta("alison_pagina") + conta("alison_xdisk") },
    numeri: { visite7: conta("visita", da7), visite30: conta("visita"), contatti: lead.length, nuovi: lead.filter((x: J) => x.stato === "nuovo").length, daChiamare: lead.filter((x: J) => x.stato === "da_chiamare").length, iscritti: lead.filter((x: J) => x.stato === "iscritto").length, promemoriaOggi: lead.filter((x: J) => x.promemoria && x.promemoria <= g).length },
    contatti: v.contatti ? lead.map((x: J) => ({ id: x.id, tipo: TIPI[x.tipo] || x.tipo, nome: s.libero ? nascondi("nome", x.nome) : x.nome, email: s.libero ? nascondi("email", x.email) : x.email, telefono: s.libero ? nascondi("tel", x.telefono) : x.telefono, messaggio: x.messaggio, stato: x.stato, note: x.note, promemoria: x.promemoria, creato_il: x.creato_il, fonte: x.fonte || null, tipoCod: x.tipo, diario: att.filter((a: J) => a.lead_id === x.id).slice(0, 30) })) : [],
    agenda: v.contatti ? ag.map((x: J) => ({ ...x, ora: x.ora ? String(x.ora).slice(0, 5) : null, titolo: s.libero && x.lead_id ? x.titolo.split(" ")[0] + " …" : x.titolo })) : [],
    gruppi: (await gruppiDi(l.id)).map((g: J) => ({ id: g.id, nome: g.nome, icona: g.icona, nonLetti: g.nonLetti })),
    modifiche: mod, campagna: cOk ? { slug: ca.slug, titolo: ca.titolo } : null };
}
async function leadAggiorna(pointId: string | null, b: J, chi: string) {
  const id = Number(b.lead_id), x = (await db("GET", "point_lead?select=id,point_id,stato,nome&id=eq." + id))[0];
  if (!x || (pointId && x.point_id !== pointId)) return { status: "error", message: "Contatto non trovato" };
  const p: J = { aggiornato_il: new Date().toISOString(), aggiornato_da: chi };
  if (b.stato !== undefined) { if (!STATI.includes(b.stato)) return { status: "error", message: "Stato non valido" }; p.stato = b.stato; }
  if (b.note !== undefined) p.note = String(b.note || "").slice(0, 2000);
  if (b.promemoria !== undefined) p.promemoria = /^\d{4}-\d{2}-\d{2}$/.test(String(b.promemoria || "")) ? b.promemoria : null;
  await db("PATCH", "point_lead?id=eq." + id, p, "return=minimal");
  await evento(x.point_id, "crm", { lead: id, da: x.stato, a: p.stato || x.stato, chi });
  if (p.stato === "iscritto" && x.stato !== "iscritto") await avvisaCeo("🎉 <b>Point " + escTg(x.point_id) + "</b>: " + escTg(x.nome || "un contatto") + " segnato come «iscritto» nella X-DISK.");
  return { status: "success" };
}
const CAMPI_SCHEDA = ["nome_point", "titolo", "frase", "bio", "storia", "citta", "whatsapp", "email_pubblica", "foto_url", "video_url", "luxury_url", "vetrina_url", "orari", "eventi", "social", "codice_accettato", "consenso_pubblicazione"];
function pulisciScheda(r: J) {
  const c: J = {};
  CAMPI_SCHEDA.forEach((k) => {
    if (r[k] === undefined) return;
    if (k === "social") { const so: J = {}; ["instagram", "facebook", "tiktok", "youtube", "linkedin"].forEach((x) => { const v = String((r.social || {})[x] || "").trim(); if (v) so[x] = v.slice(0, 300); }); c.social = so; }
    else if (k === "codice_accettato" || k === "consenso_pubblicazione") c[k] = r[k] === true;
    else c[k] = String(r[k] ?? "").slice(0, k === "storia" || k === "bio" ? 6000 : 1000);
  });
  return c;
}
/** Dalla scheda alla riga della pagina (solo campi sicuri) */
function schedaInLeader(c: J) {
  const p: J = {};
  ["nome_point", "titolo", "frase", "bio", "storia", "citta", "whatsapp", "email_pubblica", "orari", "eventi"].forEach((k) => { if (c[k] !== undefined) p[k] = String(c[k] || "").trim() || null; });
  if (c.foto_url !== undefined) p.foto_url = /^https:\/\//.test(String(c.foto_url || "")) ? c.foto_url : null;
  if (c.vetrina_url !== undefined) p.vetrina_url = /^https:\/\//.test(String(c.vetrina_url || "")) ? String(c.vetrina_url).trim() : null;
  if (c.luxury_url !== undefined) p.luxury_url = /^https:\/\//.test(String(c.luxury_url || "")) ? String(c.luxury_url).trim() : null;
  if (c.video_url !== undefined) p.video_url = /^(https:\/\/|\/media\/)/.test(String(c.video_url || "")) ? c.video_url : null;
  if (c.social) { const so: J = {}; Object.keys(c.social).forEach((k) => { if (/^https:\/\//.test(c.social[k])) so[k] = c.social[k]; }); p.social = so; }
  return p;
}
const CAMPI_PROPOSTA = ["bio", "storia", "foto_url", "video_url", "citta", "whatsapp", "email_pubblica", "social", "frase", "orari", "eventi"];

async function routeXdisk(b: J): Promise<J> {
  switch (b.action) {
    case "xdisk_stato": { const l = await leader(b.id); if (!l) return { status: "error", message: "Point non trovato" }; return { status: "success", protetta: !!l.xdisk_hash, nome: l.nome_point || (l.nome + " Point") }; }
    case "xdisk_entra": {
      const l = await leader(b.id); if (!l) return { status: "error", message: "Point non trovato" };
      if (b.sessionToken) {
        await ceo(b.sessionToken); const t = uuid();
        await db("POST", "xdisk_sessioni", [{ token: t, point_id: l.id, libero: false, ceo: true, scade: new Date(Date.now() + 3600e3).toISOString() }], "return=minimal");
        return { status: "success", token: t, libero: false, ceo: true };
      }
      if (l.stato_percorso === "chiuso") return { status: "error", message: "Il tuo spazio X-DISK è chiuso. Per informazioni scrivi alla Presidenza di Suprema Future X." };
      if (l.xdisk_hash) {
        const err = await db("GET", "point_eventi?select=id&point_id=eq." + enc(l.id) + "&tipo=eq.xdisk_errore&il=gte." + enc(iso(15 * 60e3)) + "&limit=20");
        if (err.length >= 8) return { status: "error", message: "Troppi tentativi: riprova tra 15 minuti." };
        if (!(await pwOk(String(b.password || ""), l.xdisk_hash))) { await evento(l.id, "xdisk_errore"); return { status: "error", message: "Password non corretta." }; }
      }
      const t = uuid();
      await db("POST", "xdisk_sessioni", [{ token: t, point_id: l.id, libero: !l.xdisk_hash, ceo: false, scade: new Date(Date.now() + 6 * 3600e3).toISOString() }], "return=minimal");
      await db("PATCH", "leader?id=eq." + enc(l.id), { xdisk_ultimo_accesso: new Date().toISOString() }, "return=minimal");
      await evento(l.id, "xdisk_accesso", { libero: !l.xdisk_hash });
      return { status: "success", token: t, libero: !l.xdisk_hash };
    }
    // Password dimenticata: lo script Google crea il codice di 6 cifre e lo manda all'email del Point
    case "xdisk_recupero_chiedi": {
      const l = await leader(b.id); if (!l) return { status: "error", message: "Point non trovato" };
      if (l.stato_percorso === "chiuso") return { status: "error", message: "Il tuo spazio X-DISK è chiuso. Per informazioni scrivi alla Presidenza di Suprema Future X." };
      if (!l.xdisk_hash) return { status: "error", message: "La tua X-DISK non ha ancora una password: ricarica la pagina ed entra." };
      const ric = await db("GET", "point_eventi?select=id&point_id=eq." + enc(l.id) + "&tipo=eq.xdisk_rec_richiesta&il=gte." + enc(iso(3600e3)) + "&limit=10");
      if (ric.length >= 3) return { status: "error", message: "Hai già chiesto 3 codici nell'ultima ora: controlla la posta (anche nello spam) oppure riprova più tardi." };
      await evento(l.id, "xdisk_rec_richiesta");
      let j: J = {};
      try { const r = await fetch(GAS, { method: "POST", body: JSON.stringify({ action: "xdisk_recupero_mail", id: l.id }), redirect: "follow" }); j = JSON.parse(await r.text()); } catch (_) { /* */ }
      const nome = escTg(l.nome_point || l.nome);
      if (j.status === "success") {
        await avvisaCeo("🔑 <b>X-DISK</b> · " + nome + ": ha chiesto il codice per recuperare la password (inviato per email).");
        await approvazioneXd("XDISK_PASSWORD", l, "🔑 " + (l.nome_point || l.nome) + ": password dimenticata, codice inviato", "Il " + oraRoma() + " il Point ha chiesto il codice per recuperare la password della X-DISK. Codice inviato a " + String(j.email || "la sua email") + ". Approva per segnarla come vista. Se non è stato il Point, azzera la password da 📡 Dati ricevuti dai Point → 🔒 Accesso X-DISK.");
        return { status: "success", email: String(j.email || "") };
      }
      await avvisaCeo("🔑 <b>X-DISK</b> · " + nome + ": ha dimenticato la password" + (j.status === "no_email" ? " e non ha un'email registrata" : " ma l'email con il codice non è partita") + ". Azzerala dalla X-BOX: 📡 Dati ricevuti dai Point → 🔒 Accesso X-DISK.");
      await approvazioneXd("XDISK_SBLOCCO", l, "🔑 " + (l.nome_point || l.nome) + ": chiede di azzerare la password", "Il " + oraRoma() + " il Point ha premuto «Password dimenticata?» ma " + (j.status === "no_email" ? "non ha un'email registrata" : "l'email con il codice non è partita") + ". Premi «Azzera la password»: la X-DISK torna ad accesso libero e il Point ne sceglie una nuova al prossimo ingresso.");
      return { status: "error", message: "Non riusciamo a mandarti il codice per email. Abbiamo avvisato la Presidenza, che ti sbloccherà a breve." };
    }
    case "xdisk_recupero_conferma": {
      const l = await leader(b.id); if (!l) return { status: "error", message: "Point non trovato" };
      if (l.stato_percorso === "chiuso") return { status: "error", message: "Il tuo spazio X-DISK è chiuso. Per informazioni scrivi alla Presidenza di Suprema Future X." };
      const codice = String(b.codice || "").replace(/\D/g, ""), nuova = String(b.nuova || "");
      if (!pwForte(nuova)) return { status: "error", message: PW_REGOLA };
      const err = await db("GET", "point_eventi?select=id&point_id=eq." + enc(l.id) + "&tipo=eq.xdisk_rec_errore&il=gte." + enc(iso(15 * 60e3)) + "&limit=10");
      if (err.length >= 5) return { status: "error", message: "Troppi tentativi: riprova tra 15 minuti." };
      const r = (await db("GET", "leader?select=xdisk_rec_hash,xdisk_rec_scade&id=eq." + enc(l.id)))[0] || {};
      const ok = codice.length === 6 && !!r.xdisk_rec_hash && !!r.xdisk_rec_scade && new Date(r.xdisk_rec_scade).getTime() > Date.now() && (await sha256("rec|" + l.id + "|" + codice)) === r.xdisk_rec_hash;
      if (!ok) { await evento(l.id, "xdisk_rec_errore"); return { status: "error", message: "Codice non valido o scaduto. Controlla l'email oppure chiedi un codice nuovo." }; }
      const ora = new Date().toISOString();
      await db("PATCH", "leader?id=eq." + enc(l.id), { xdisk_hash: await hashPw(nuova, uuid().slice(0, 16)), xdisk_impostata_il: ora, xdisk_rec_hash: null, xdisk_rec_scade: null, xdisk_ultimo_accesso: ora }, "return=minimal");
      await db("DELETE", "xdisk_sessioni?point_id=eq." + enc(l.id), undefined, "return=minimal");
      const t = uuid();
      await db("POST", "xdisk_sessioni", [{ token: t, point_id: l.id, libero: false, ceo: false, scade: new Date(Date.now() + 6 * 3600e3).toISOString() }], "return=minimal");
      try {
        const ap = (await db("GET", "approvazioni?select=id,dettagli&tipo=eq.XDISK_PASSWORD&riferimento=eq." + enc(l.id) + "&order=creato_il.desc&limit=1"))[0];
        if (ap) await db("PATCH", "approvazioni?id=eq." + ap.id, { dettagli: String(ap.dettagli || "").slice(0, 800) + " ✓ Password cambiata dal Point il " + oraRoma() + "." }, "return=minimal");
      } catch (_) { /* non blocca */ }
      await evento(l.id, "xdisk_rec_ok"); await avvisaCeo("🔑 <b>X-DISK</b> · " + escTg(l.nome_point || l.nome) + ": password recuperata con il codice email.");
      return { status: "success", token: t, libero: false };
    }
    case "point_alison": return alison(b, "pagina");
    case "point_mappa": { /* solo gli id dei Point attivi, per la mappa del sito (indirizzi già pubblici) */
      const r = await db("GET", "leader?select=id,aggiornato_il&stato=eq.attiva&order=id");
      return { status: "success", point: (r || []).map((x: J) => ({ id: x.id, agg: x.aggiornato_il || null })) };
    }
    case "point_info": {
      const l = await leader(b.id); if (!l || l.stato !== "attiva") return { status: "error" };
      if (!b.anteprima) await evento(l.id, "visita");
      return { status: "success", alison: !!l.anthropic_key && vociAttive(l).alison, luxury_url: l.luxury_url || null, vetrina_url: l.vetrina_url || null };
    }
  }
  const s = await sessioneXd(b.token);
  switch (b.action) {
    case "xdisk_dati": return xdDati(s);
    case "xdisk_lead": await richiediVoce(s, "contatti"); return leadAggiorna(s.id, b, s.ceo ? "CEO" : "corsista");
    case "xdisk_password": {
      const l = (await leader(s.id))!, nuova = String(b.nuova || "");
      if (!pwForte(nuova)) return { status: "error", message: PW_REGOLA };
      if (l.xdisk_hash && s.libero && !(await pwOk(String(b.attuale || ""), l.xdisk_hash))) return { status: "error", message: "La password attuale non è corretta." };
      await db("PATCH", "leader?id=eq." + enc(l.id), { xdisk_hash: await hashPw(nuova, uuid().slice(0, 16)), xdisk_impostata_il: new Date().toISOString() }, "return=minimal");
      await db("PATCH", "xdisk_sessioni?token=eq." + enc(s.token), { libero: false }, "return=minimal");
      await evento(l.id, "xdisk_password"); await avvisaCeo("🔒 <b>X-DISK</b> · " + escTg(l.nome_point || l.nome) + ": password impostata.");
      return { status: "success" };
    }
    case "xdisk_proposta": {
      await richiediVoce(s, "pagina");
      const c: J = {}, r = b.campi || {};
      CAMPI_PROPOSTA.forEach((k) => { if (r[k] !== undefined) c[k] = k === "social" ? r[k] : String(r[k] || "").slice(0, 4000); });
      if (!Object.keys(c).length) return { status: "error", message: "Nessuna modifica da inviare." };
      await db("POST", "point_modifiche", [{ point_id: s.id, campi: c }], "return=minimal");
      await evento(s.id, "proposta", { campi: Object.keys(c) });
      await avvisaCeo("📝 <b>X-DISK</b> · " + escTg(s.id) + " propone modifiche alla pagina (" + escTg(Object.keys(c).join(", ")) + ").\nX-BOX → Dati ricevuti dai Point → Approva.");
      return { status: "success" };
    }
    case "xdisk_chiave": {
      await richiediVoce(s, "alison");
      if (b.rimuovi === true) { await db("PATCH", "leader?id=eq." + enc(s.id), { anthropic_key: null, anthropic_attiva_il: null }, "return=minimal"); await evento(s.id, "alison_chiave", { rimossa: true }); return { status: "success", attiva: false }; }
      const k = String(b.chiave || "").trim();
      if (!/^sk-ant-[A-Za-z0-9_\-]{20,}$/.test(k)) return { status: "error", message: "La chiave non sembra giusta: deve iniziare con «sk-ant-». Copiala di nuovo dalla console di Anthropic." };
      const p = await claude("Rispondi solo con la parola OK.", [{ role: "user", content: "Prova" }], k);
      if (!p.ok) return { status: "error", message: "Anthropic non accetta la chiave: " + p.errore + ". Controlla di avere credito (Billing) e riprova." };
      await db("PATCH", "leader?id=eq." + enc(s.id), { anthropic_key: k, anthropic_attiva_il: new Date().toISOString() }, "return=minimal");
      await evento(s.id, "alison_chiave", { attiva: true }); await avvisaCeo("🤖 <b>Alison del Point " + escTg(s.id) + "</b> attivata con la chiave Anthropic del corsista.");
      return { status: "success", attiva: true, fine_chiave: k.slice(-4) };
    }
    case "xdisk_alison": await richiediVoce(s, "alison"); return alison({ ...b, id: s.id }, "xdisk");
    case "xdisk_esci": await db("DELETE", "xdisk_sessioni?token=eq." + enc(s.token), undefined, "return=minimal"); return { status: "success" };
    case "xdisk_apri": {
      if (s.ceo) return { status: "success" };
      if (b.elemento_id) {
        const id = Number(b.elemento_id), x = (await db("GET", "academy_stato?select=aperture,aperto_il&elemento_id=eq." + id + "&point_id=eq." + enc(s.id)))[0];
        await db("POST", "academy_stato?on_conflict=elemento_id,point_id", [{ elemento_id: id, point_id: s.id, aperto_il: (x && x.aperto_il) || new Date().toISOString(), aperture: ((x && x.aperture) || 0) + 1 }], "resolution=merge-duplicates,return=minimal");
        await evento(s.id, "apre", { elemento: id, titolo: String(b.titolo || "").slice(0, 120) });
      } else if (VOCI.concat(["cruscotto", "accesso"]).includes(b.voce)) {
        await evento(s.id, "apre", { voce: b.voce });
        if (b.voce === "messaggi") await db("PATCH", "point_messaggi?point_id=eq." + enc(s.id) + "&da=eq.ceo&letto_il=is.null", { letto_il: new Date().toISOString() }, "return=minimal");
      }
      return { status: "success" };
    }
    case "xdisk_fatto": {
      const id = Number(b.elemento_id), e = (await db("GET", "academy_elementi?select=id,titolo,kit&id=eq." + id))[0];
      await richiediVoce(s, e && e.kit ? "academy" : "obiettivi");
      if (!e) return { status: "error", message: "Compito non trovato" };
      const fatto = b.fatto !== false;
      await db("POST", "academy_stato?on_conflict=elemento_id,point_id", [{ elemento_id: id, point_id: s.id, fatto_il: fatto ? new Date().toISOString() : null, nota: String(b.nota || "").slice(0, 1000) || null }], "resolution=merge-duplicates,return=minimal");
      if (!s.ceo) {
        await evento(s.id, fatto ? "compito_fatto" : "compito_riaperto", { elemento: id, titolo: e.titolo });
        if (fatto) { const l = (await leader(s.id))!; await avvisaCeo("✅ <b>Alison-" + l.alison_num + "</b> · " + escTg(l.nome_point || l.nome) + " ha segnato come fatto: «" + escTg(e.titolo) + "»" + (b.nota ? "\n📝 " + escTg(String(b.nota).slice(0, 300)) : "")); }
      }
      return { status: "success" };
    }
    case "xdisk_lead_nuovo": {
      await richiediVoce(s, "contatti");
      if (s.libero) return { status: "error", message: "Per aggiungere contatti imposta prima la tua password (🔒 Accesso)." };
      if (b.consenso !== true) return { status: "error", message: "Puoi aggiungere una persona solo se ti ha dato il consenso a essere ricontattata." };
      const nome = String(b.nome || "").trim().slice(0, 120), tel = String(b.telefono || "").trim().slice(0, 30), em = String(b.email || "").trim().slice(0, 160);
      if (nome.length < 2 || (!tel && !em)) return { status: "error", message: "Scrivi il nome e almeno telefono o email." };
      const tot = await db("GET", "point_lead?select=id&point_id=eq." + enc(s.id) + "&fonte=eq.manuale&creato_il=gte." + enc(iso(864e5)) + "&limit=101");
      if (tot.length >= 100) return { status: "error", message: "Hai già aggiunto molti contatti oggi: riprova domani." };
      const r = await db("POST", "point_lead", [{ point_id: s.id, tipo: "MANUALE", nome, telefono: tel, email: em, messaggio: String(b.note || "").slice(0, 500) || null, stato: "da_chiamare", fonte: "manuale", consenso: true, aggiornato_da: s.ceo ? "CEO" : "corsista" }], "return=representation");
      await evento(s.id, "crm", { lead: r[0].id, a: "da_chiamare", chi: s.ceo ? "CEO" : "corsista", nuovo: true });
      return { status: "success", id: r[0].id };
    }
    case "xdisk_lead_attivita": {
      await richiediVoce(s, "contatti");
      const lid = Number(b.lead_id), x = (await db("GET", "point_lead?select=id,point_id&id=eq." + lid))[0];
      if (!x || x.point_id !== s.id) return { status: "error", message: "Contatto non trovato" };
      const tipo = ["chiamata", "whatsapp", "email", "incontro", "nota"].includes(b.tipo) ? b.tipo : "nota";
      const t = String(b.testo || "").trim().slice(0, 1000);
      const r = await db("POST", "point_lead_attivita", [{ lead_id: lid, point_id: s.id, tipo, testo: t || null, chi: s.ceo ? "CEO" : "corsista" }], "return=representation");
      await evento(s.id, "crm", { lead: lid, attivita: tipo, chi: s.ceo ? "CEO" : "corsista" });
      return { status: "success", attivita: r[0] };
    }
    case "xdisk_agenda": {
      await richiediVoce(s, "contatti");
      const id = Number(b.id) || 0;
      if (id) { const x = (await db("GET", "point_agenda?select=id,point_id&id=eq." + id))[0]; if (!x || x.point_id !== s.id) return { status: "error", message: "Appuntamento non trovato" }; }
      if (b.op === "elimina") { if (!id) return { status: "error", message: "Appuntamento non trovato" }; await db("DELETE", "point_agenda?id=eq." + id, undefined, "return=minimal"); return { status: "success" }; }
      if (b.op === "fatto") { if (!id) return { status: "error", message: "Appuntamento non trovato" }; await db("PATCH", "point_agenda?id=eq." + id, { fatto: b.fatto !== false }, "return=minimal"); return { status: "success" }; }
      const giorno = String(b.giorno || ""), ora = String(b.ora || ""), titolo = String(b.titolo || "").trim().slice(0, 160);
      if (!/^\d{4}-\d{2}-\d{2}$/.test(giorno)) return { status: "error", message: "Scegli il giorno." };
      if (ora && !/^\d{2}:\d{2}$/.test(ora)) return { status: "error", message: "Ora non valida." };
      if (titolo.length < 2) return { status: "error", message: "Scrivi cosa devi fare." };
      let lead_id: number | null = Number(b.lead_id) || null;
      if (lead_id) { const x = (await db("GET", "point_lead?select=id,point_id&id=eq." + lead_id))[0]; if (!x || x.point_id !== s.id) lead_id = null; }
      const r: J = { point_id: s.id, giorno, ora: ora || null, titolo, nota: String(b.nota || "").slice(0, 1000) || null, lead_id };
      if (!id) { const n = await db("GET", "point_agenda?select=id&point_id=eq." + enc(s.id) + "&creato_il=gte." + enc(iso(864e5))); if (n.length >= 200) return { status: "error", message: "Hai già inserito molti appuntamenti oggi: riprova domani." }; }
      const out = id ? await db("PATCH", "point_agenda?id=eq." + id, r, "return=representation") : await db("POST", "point_agenda", [r], "return=representation");
      return { status: "success", voce: { ...out[0], ora: out[0].ora ? String(out[0].ora).slice(0, 5) : null } };
    }
    case "xdisk_scheda": {
      await richiediVoce(s, "pagina");
      const c = pulisciScheda(b.campi || {}), invia = b.invia === true, ora = new Date().toISOString();
      const prima = (await db("GET", "point_scheda?select=stato&point_id=eq." + enc(s.id)))[0];
      if (invia) {
        if (String(c.bio || "").trim().length < 20) return { status: "error", message: "Scrivi almeno qualche riga in «Chi sono» prima di inviare." };
        if (!c.codice_accettato) return { status: "error", message: "Per inviare i dati definitivi spunta «Ho letto e accetto il Codice del Leader»." };
        if (!c.consenso_pubblicazione) return { status: "error", message: "Spunta il consenso alla pubblicazione dei tuoi dati e della tua foto sulla pagina." };
      }
      const r: J = { point_id: s.id, campi: c, salvata_il: ora, stato: invia ? "inviata" : (prima && prima.stato === "inviata" ? "inviata" : "compilazione") };
      if (invia) r.inviata_il = ora;
      await db("POST", "point_scheda?on_conflict=point_id", [r], "resolution=merge-duplicates,return=minimal");
      if (invia && !s.ceo) {
        const l = (await leader(s.id))!;
        await evento(s.id, "scheda_inviata");
        await avvisaCeo("📥 <b>Dati definitivi ricevuti</b> da " + escTg(l.nome_point || l.nome) + " (Alison-" + l.alison_num + ").\nX-BOX → Dati ricevuti dai Point → " + (l.stato === "attiva" ? "«Aggiorna la pagina online»" : "«Crea la bozza in automatico»") + ".");
      }
      return { status: "success", stato: r.stato };
    }
    case "xdisk_foto": {
      await richiediVoce(s, "pagina");
      const mime = String(b.mime || ""), ext = ({ "image/jpeg": "jpg", "image/png": "png", "image/webp": "webp" } as J)[mime];
      if (!ext) return { status: "error", message: "Usa una foto JPG, PNG o WEBP." };
      let bin: Uint8Array;
      try { const raw = atob(String(b.dati || "")); bin = new Uint8Array(raw.length); for (let i = 0; i < raw.length; i++) bin[i] = raw.charCodeAt(i); } catch (_) { return { status: "error", message: "Foto non leggibile." }; }
      if (bin.length < 1000 || bin.length > 5.5e6) return { status: "error", message: "La foto deve pesare meno di 5 MB." };
      const nomeF = s.id + "/" + uuid().slice(0, 12) + "." + ext;
      const up = await fetch(SB + "/storage/v1/object/point-media/" + nomeF, { method: "POST", headers: { apikey: KEY, Authorization: "Bearer " + KEY, "content-type": mime, "x-upsert": "true" }, body: bin });
      if (up.status >= 300) return { status: "error", message: "Caricamento non riuscito: riprova." };
      await evento(s.id, "foto_caricata");
      return { status: "success", url: SB + "/storage/v1/object/public/point-media/" + nomeF };
    }
    case "xdisk_risposta": {
      const id = Number(b.elemento_id), e = (await db("GET", "academy_elementi?select=id,titolo,tipo,campi&id=eq." + id))[0];
      if (!e || !Array.isArray(e.campi)) return { status: "error", message: "Modulo non trovato" };
      const ris: J = {}; e.campi.forEach((c: J) => { const v = (b.risposte || {})[c.k]; if (v !== undefined && v !== null) ris[c.k] = String(v).slice(0, 3000); });
      if (!Object.values(ris).some((v) => String(v).trim())) return { status: "error", message: "Rispondi almeno a una domanda." };
      await db("POST", "academy_stato?on_conflict=elemento_id,point_id", [{ elemento_id: id, point_id: s.id, risposte: ris, fatto_il: new Date().toISOString() }], "resolution=merge-duplicates,return=minimal");
      if (!s.ceo) {
        await evento(s.id, "modulo_inviato", { elemento: id, titolo: e.titolo });
        const l = (await leader(s.id))!;
        await avvisaCeo("📝 <b>" + escTg(l.nome_point || l.nome) + "</b> (Alison-" + l.alison_num + ") ha compilato «" + escTg(e.titolo) + "».\nRisposte: X-BOX → Suprema Academy Utenti → Point.");
      }
      return { status: "success" };
    }
    case "xdisk_msg": {
      await richiediVoce(s, "messaggi");
      let t = String(b.testo || "").trim().slice(0, 2000), allegato: J | null = null;
      if (b.dati) { const u = await caricaDoc(b, "posta/" + s.id); if (u.status !== "success") return u; allegato = { nome: String(b.nome || u.nome).slice(0, 120), url: u.url }; if (!t) t = "📎 Ti mando un documento."; }
      if (!t) return { status: "error", message: "Scrivi un messaggio." };
      await db("POST", "point_messaggi", [{ point_id: s.id, da: s.ceo ? "ceo" : "corsista", testo: t, allegato }], "return=minimal");
      if (!s.ceo) { await evento(s.id, "messaggio_al_ceo"); const l = (await leader(s.id))!; await avvisaCeo("📨 <b>Messaggio da " + escTg(l.nome_point || l.nome) + "</b> (Alison-" + l.alison_num + ")\n" + escTg(t.slice(0, 800)) + "\n\nRispondi da X-BOX → Suprema Academy Utenti → Messaggi."); }
      return { status: "success", allegato, testo: t };
    }
    case "xdisk_crm_collega": {
      if (s.ceo) return { status: "error", message: "Il collegamento al foglio lo fa il corsista dalla sua X-DISK." };
      if (s.libero) return { status: "error", message: "Prima imposta la password della tua X-DISK in «🔒 Accesso»: così i contatti nel foglio si vedono per intero e sono protetti." };
      if (b.scollega) { await db("PATCH", "leader?id=eq." + enc(s.id), { crm_chiave_hash: null, crm_chiave_il: null }, "return=minimal"); await evento(s.id, "crm_scollegato"); return { status: "success" }; }
      const k = uuid() + uuid().slice(0, 8);
      await db("PATCH", "leader?id=eq." + enc(s.id), { crm_chiave_hash: await sha256("crm|" + k), crm_chiave_il: new Date().toISOString() }, "return=minimal");
      await evento(s.id, "crm_collegato");
      const url = "https://evqtdeuunzdywpbynvwb.supabase.co/functions/v1/sfx-point?csv=contatti&id=" + enc(s.id) + "&k=" + k;
      return { status: "success", url, formula: '=IMPORTDATA("' + url + '")' };
    }
    case "xdisk_gruppi": return { status: "success", gruppi: await gruppiDi(s.id) };
    case "xdisk_gruppo": {
      const gid = Number(b.id), m = (await db("GET", "gruppi_membri?select=ruolo,silenziato&gruppo_id=eq." + gid + "&point_id=eq." + enc(s.id)))[0];
      const g = (await db("GET", "gruppi?select=id,nome,descrizione,icona,chi_scrive,media&attivo=eq.true&id=eq." + gid))[0];
      if (!m || !g) return { status: "error", message: "Non fai parte di questo gruppo." };
      const c = await chatGruppo(gid, false, b.prima);
      if (!s.ceo && !b.prima) await db("PATCH", "gruppi_membri?gruppo_id=eq." + gid + "&point_id=eq." + enc(s.id), { letto_il: new Date().toISOString() }, "return=minimal");
      const puo = !m.silenziato && (g.chi_scrive === "tutti" || (g.chi_scrive === "moderatori" && m.ruolo === "moderatore"));
      return { status: "success", gruppo: g, ruolo: m.ruolo, puoScrivere: puo, io: s.id, ...c, membri: c.membri.map((x: J) => ({ nome: x.nome, ruolo: x.ruolo })) };
    }
    case "xdisk_gruppo_scrivi": {
      const gid = Number(b.id), m = (await db("GET", "gruppi_membri?select=ruolo,silenziato&gruppo_id=eq." + gid + "&point_id=eq." + enc(s.id)))[0];
      const g = (await db("GET", "gruppi?select=id,nome,chi_scrive,media&attivo=eq.true&id=eq." + gid))[0];
      if (!m || !g) return { status: "error", message: "Non fai parte di questo gruppo." };
      if (m.silenziato) return { status: "error", message: "In questo gruppo al momento puoi solo leggere." };
      if (g.chi_scrive === "admin" || (g.chi_scrive === "moderatori" && m.ruolo !== "moderatore")) return { status: "error", message: "In questo gruppo scrive solo la Presidenza." };
      const recenti = await db("GET", "gruppi_msg?select=id&da=eq." + enc(s.id) + "&creato_il=gte." + enc(iso(10 * 60e3)) + "&limit=30");
      if (recenti.length >= 20) return { status: "error", message: "Hai scritto molti messaggi di seguito: aspetta qualche minuto." };
      let t = String(b.testo || "").trim().slice(0, 3000), allegato: J | null = null;
      if (b.dati) { if (!g.media) return { status: "error", message: "In questo gruppo non si possono mandare file." };
        const u = await caricaDoc(b, "gruppi/" + gid); if (u.status !== "success") return u; allegato = { nome: String(b.nome || u.nome).slice(0, 120), url: u.url, mime: String(b.mime || "") }; }
      if (!t && !allegato) return { status: "error", message: "Scrivi un messaggio." };
      await db("POST", "gruppi_msg", [{ gruppo_id: gid, da: s.ceo ? "ceo" : s.id, testo: t || null, allegato }], "return=minimal");
      if (!s.ceo) { await db("PATCH", "gruppi_membri?gruppo_id=eq." + gid + "&point_id=eq." + enc(s.id), { letto_il: new Date().toISOString() }, "return=minimal"); const l = (await leader(s.id))!;
        await avvisaCeo("👥 <b>" + escTg(g.nome) + "</b> · " + escTg(l.nome_point || l.nome) + "\n" + escTg((t || "").slice(0, 400)) + (allegato ? "\n📎 " + escTg(allegato.nome) : "") + "\n\nX-BOX → 👥 Gruppi."); }
      return { status: "success" };
    }
    case "xdisk_gruppo_mod": {
      const x = (await db("GET", "gruppi_msg?select=id,gruppo_id,da&id=eq." + Number(b.msg_id)))[0]; if (!x) return { status: "error", message: "Messaggio non trovato" };
      const m = (await db("GET", "gruppi_membri?select=ruolo&gruppo_id=eq." + x.gruppo_id + "&point_id=eq." + enc(s.id)))[0];
      if (!m || m.ruolo !== "moderatore") return { status: "error", message: "Solo i moderatori possono farlo." };
      if (x.da === "ceo" && b.nascondi !== undefined) return { status: "error", message: "I messaggi della Presidenza non si nascondono." };
      const p: J = {}; if (b.nascondi !== undefined) { p.nascosto = !!b.nascondi; p.nascosto_da = b.nascondi ? s.id : null; } if (b.fissa !== undefined) p.fissato = !!b.fissa;
      if (!Object.keys(p).length) return { status: "error", message: "Niente da fare" };
      await db("PATCH", "gruppi_msg?id=eq." + x.id, p, "return=minimal");
      if (p.nascosto) { const l = (await leader(s.id))!; await avvisaCeo("🛡 Il moderatore <b>" + escTg(l.nome_point || l.nome) + "</b> ha nascosto un messaggio in un gruppo. Lo rivedi in X-BOX → 👥 Gruppi."); }
      return { status: "success" };
    }
    case "xdisk_email_lavoro": {
      const em = String(b.email || "").trim().toLowerCase();
      if (!emailOk(em)) return { status: "error", message: "Scrivi un indirizzo email valido (es. nome.cognome.sfx@gmail.com)." };
      const l = (await leader(s.id))!; const f: J = { ...(l.passi_fatti || {}), email: new Date().toISOString() };
      await db("PATCH", "leader?id=eq." + enc(s.id), { email_lavoro: em, passi_fatti: f }, "return=minimal");
      if (!s.ceo) { await evento(s.id, "email_lavoro", { email: em }); await avvisaCeo("✉️ <b>" + escTg(l.nome_point || l.nome) + "</b> ha registrato l'email di lavoro: " + escTg(em)); }
      return { status: "success", email_lavoro: em, fatti: f };
    }
    case "xdisk_push": {
      const chiave = await impostazione("push_vapid_pubblica");
      if (!b.sub && !b.off) return { status: "success", chiave: chiave || null };
      if (s.ceo) return { status: "error", message: "Anteprima del CEO: le notifiche si attivano dalla X-DISK del Point." };
      const ep = String((b.sub && b.sub.endpoint) || b.endpoint || "");
      if (!/^https:\/\/[^\s]{10,900}$/.test(ep)) return { status: "error", message: "Iscrizione non valida" };
      if (b.off) { await db("DELETE", "push_iscrizioni?endpoint=eq." + enc(ep) + "&point_id=eq." + enc(s.id), undefined, "return=minimal"); return { status: "success", attive: false }; }
      const k = b.sub.keys || {}, p256 = String(k.p256dh || ""), au = String(k.auth || "");
      if (!/^[A-Za-z0-9_-]{40,200}$/.test(p256) || !/^[A-Za-z0-9_-]{10,100}$/.test(au)) return { status: "error", message: "Iscrizione non valida" };
      await db("DELETE", "push_iscrizioni?endpoint=eq." + enc(ep), undefined, "return=minimal");
      const tutte = await db("GET", "push_iscrizioni?select=id&point_id=eq." + enc(s.id) + "&order=creato_il.asc");
      if (tutte.length >= 10) await db("DELETE", "push_iscrizioni?id=eq." + tutte[0].id, undefined, "return=minimal");
      await db("POST", "push_iscrizioni", [{ point_id: s.id, endpoint: ep, p256dh: p256, auth: au, dispositivo: String(b.dispositivo || "").slice(0, 80) || null }], "return=minimal");
      return { status: "success", attive: true };
    }
    case "xdisk_sponsor": {
      if (s.ceo) return { status: "error", message: "Anteprima del CEO: qui non si avvia nulla." };
      const l = (await leader(s.id))!; const k = await sponsorPer(l.ruolo || "corsista");
      if (!k) return { status: "error", message: "Al momento non c'è una sponsorizzata pronta." };
      const budget = Math.max(0, Math.min(1000, Number(b.budget) || 0)), giorni = Math.max(0, Math.min(90, Math.round(Number(b.giorni) || 0)));
      const f: J = { ...(l.passi_fatti || {}), sponsor: new Date().toISOString() };
      await db("PATCH", "leader?id=eq." + enc(s.id), { passi_fatti: f }, "return=minimal");
      await evento(s.id, "sponsor_avviata", { versione: k.versione || 1, budget, giorni });
      await avvisaCeo("📣 <b>" + escTg(l.nome_point || l.nome) + "</b> ha avviato la sponsorizzata «" + escTg(k.titolo || "") + "»" + (budget ? " · " + budget + " €/giorno" : "") + (giorni ? " per " + giorni + " giorni" : ""));
      return { status: "success", fatti: f };
    }
    case "xdisk_passo": {
      const k = String(b.chiave || "").replace(/[^a-z0-9_]/g, "").slice(0, 40); if (!k) return { status: "error", message: "Passo non valido" };
      const l = (await leader(s.id))!; const f: J = { ...(l.passi_fatti || {}) };
      if ((k === "crm_copia" || k === "classroom") && b.fatto !== false && !l.email_lavoro) return { status: "error", message: "Prima registra la tua email di lavoro (passo «Crea la tua email di lavoro»)." };
      if (b.fatto === false) delete f[k]; else f[k] = new Date().toISOString();
      const agg: J = { passi_fatti: f };
      if (k === "classroom") agg.classroom_il = b.fatto === false ? null : new Date().toISOString();
      await db("PATCH", "leader?id=eq." + enc(s.id), agg, "return=minimal");
      if (k === "classroom" && b.fatto !== false && !s.ceo) await avvisaCeo("🎓 <b>" + escTg(l.nome_point || l.nome) + "</b> dice di essere entrato in Classroom con " + escTg(l.email_lavoro));
      if (!s.ceo) await evento(s.id, "passo_fatto", { chiave: k });
      return { status: "success", fatti: f };
    }
  }
  return { status: "error", message: "Azione non riconosciuta" };
}

/* ---------------- X-BOX (CEO) ---------------- */
const listaPoint = () => db("GET", "leader?select=id,nome,nome_point,stato,alison_num,pacchetto,voci,classe_id,stato_percorso,nota_ceo,xdisk_ultimo_accesso,creato_il,xdisk_hash,anthropic_key,alison_istruzioni,citta,ruolo,abbonamento,passi,passi_fatti,email_lavoro,classroom_il,whatsapp,email_pubblica&order=alison_num.asc");
const emailOk = (v: unknown) => /^[^\s@<>"']{1,64}@[a-z0-9.-]+\.[a-z]{2,}$/i.test(String(v || "").trim());
/** Classi di Classroom della Presidenza, una per ruolo: { corsista: {nome, codice, link}, aspirante: {...}, leader: {...} } */
async function classiClassroom(): Promise<J> { return (await impostazione("classroom_classi")) || {}; }
/** Sponsorizzata preparata dal CEO per i Point: { attiva, versione, titolo, testo, titolo_annuncio, pulsante, media:[{url,tipo}], budget, giorni, pubblico, ia, ruoli:[] } */
async function sponsorKit(): Promise<J> { return (await impostazione("sponsor_point")) || {}; }
async function sponsorPer(ruolo: string): Promise<J | null> { const k = await sponsorKit(); if (!k.attiva) return null; if (Array.isArray(k.ruoli) && k.ruoli.length && k.ruoli.indexOf(ruolo) < 0) return null; return k; }
const PAROLE_VIETATE = /guadagn|reddit|soldi facil|rendita|lavora da casa|opportunit[aà] di (lavoro|business)|recluta|downline|network|multilivello|passiv[oi]|libert[aà] finanziaria|diventa ricco/i;
const TIPI_DOC: J = { "application/pdf": "pdf", "application/msword": "doc", "application/vnd.openxmlformats-officedocument.wordprocessingml.document": "docx", "application/vnd.ms-powerpoint": "ppt", "application/vnd.openxmlformats-officedocument.presentationml.presentation": "pptx", "application/vnd.ms-excel": "xls", "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet": "xlsx", "image/jpeg": "jpg", "image/png": "png", "image/webp": "webp", "audio/mpeg": "mp3", "video/mp4": "mp4", "text/plain": "txt" };
async function caricaDoc(b: J, cartella: string): Promise<J> {
  const mime = String(b.mime || ""), ext = TIPI_DOC[mime];
  if (!ext) return { status: "error", message: "Formato non accettato: usa PDF, Word, PowerPoint, Excel, immagini, MP3 o MP4." };
  let bin: Uint8Array;
  try { const raw = atob(String(b.dati || "")); bin = new Uint8Array(raw.length); for (let i = 0; i < raw.length; i++) bin[i] = raw.charCodeAt(i); } catch (_) { return { status: "error", message: "File non leggibile." }; }
  if (bin.length < 10 || bin.length > 25e6) return { status: "error", message: "Il file deve pesare meno di 25 MB." };
  const base = String(b.nome || "documento").replace(/\.[^.]+$/, "").normalize("NFD").replace(/[\u0300-\u036f]/g, "").replace(/[^A-Za-z0-9]+/g, "-").replace(/^-+|-+$/g, "").slice(0, 60) || "documento";
  const nomeF = cartella + "/" + uuid().slice(0, 12) + "-" + base + "." + ext;
  const up = await fetch(SB + "/storage/v1/object/academy-doc/" + nomeF, { method: "POST", headers: { apikey: KEY, Authorization: "Bearer " + KEY, "content-type": mime }, body: bin });
  if (up.status >= 300) return { status: "error", message: "Caricamento non riuscito: riprova." };
  return { status: "success", url: SB + "/storage/v1/object/public/academy-doc/" + nomeF, nome: base + "." + ext };
}
function allegatoOk(a: J) { return a && typeof a.url === "string" && a.url.startsWith(SB + "/storage/v1/object/public/academy-doc/") ? { nome: String(a.nome || "documento").slice(0, 120), url: a.url } : null; }
async function destinatariIds(d: J) { return (await listaPoint()).filter((l: J) => perPoint({ destinatari: d || {} }, l)).map((l: J) => l.id); }


/* ---------------- gruppi (chat dei Point: admin = CEO, moderatori, membri) ---------------- */
const CHI_SCRIVE = ["tutti", "moderatori", "admin"];
async function nomiPoint(ids: string[]): Promise<J> { const u = Array.from(new Set(ids.filter((x) => x && x !== "ceo"))); if (!u.length) return {}; const r = await db("GET", "leader?select=id,nome,nome_point&id=in.(" + u.map((x) => '"' + x.replace(/"/g, "") + '"').join(",") + ")"); const o: J = {}; r.forEach((x: J) => o[x.id] = x.nome_point || (x.nome + " Point")); return o; }
async function gruppiDi(pid: string): Promise<J[]> {
  const M = await db("GET", "gruppi_membri?select=gruppo_id,ruolo,silenziato,letto_il&point_id=eq." + enc(pid)); if (!M.length) return [];
  const G = await db("GET", "gruppi?select=id,nome,descrizione,icona,chi_scrive,media,attivo,ordine&attivo=eq.true&id=in.(" + M.map((m: J) => Number(m.gruppo_id)).join(",") + ")&order=ordine.asc,id.asc");
  return Promise.all(G.map(async (g: J) => { const m = M.find((x: J) => +x.gruppo_id === +g.id);
    const nl = await db("GET", "gruppi_msg?select=id&gruppo_id=eq." + g.id + "&nascosto=eq.false&da=neq." + enc(pid) + (m.letto_il ? "&creato_il=gt." + enc(m.letto_il) : "") + "&limit=99");
    return { ...g, ruolo: m.ruolo, silenziato: m.silenziato, nonLetti: nl.length }; }));
}
async function chatGruppo(gid: number, perCeo: boolean, prima?: number): Promise<J> {
  const msg = (await db("GET", "gruppi_msg?select=id,da,testo,allegato,fissato,nascosto,nascosto_da,creato_il&gruppo_id=eq." + gid + (perCeo ? "" : "&nascosto=eq.false") + (prima ? "&id=lt." + Number(prima) : "") + "&order=id.desc&limit=80")).reverse();
  const mem = await db("GET", "gruppi_membri?select=point_id,ruolo,silenziato,aggiunto_il&gruppo_id=eq." + gid);
  const N = await nomiPoint([...msg.map((m: J) => m.da), ...mem.map((m: J) => m.point_id)]);
  const fiss = perCeo ? [] : await db("GET", "gruppi_msg?select=id,da,testo,allegato,creato_il&gruppo_id=eq." + gid + "&fissato=eq.true&nascosto=eq.false&order=id.desc&limit=5");
  const nome = (d: string) => d === "ceo" ? "Presidenza · CEO" : (N[d] || d);
  return { messaggi: msg.map((m: J) => ({ ...m, nome: nome(m.da) })), fissati: (perCeo ? msg.filter((m: J) => m.fissato && !m.nascosto) : fiss).map((m: J) => ({ ...m, nome: nome(m.da) })),
    membri: mem.map((m: J) => ({ id: m.point_id, nome: N[m.point_id] || m.point_id, ruolo: m.ruolo, silenziato: m.silenziato, aggiunto_il: m.aggiunto_il })).sort((a: J, b: J) => (a.ruolo === b.ruolo ? 0 : a.ruolo === "moderatore" ? -1 : 1) || String(a.nome).localeCompare(String(b.nome))) };
}
async function routeCeo(b: J): Promise<J> {
  await ceo(b.sessionToken);
  switch (b.action) {
    case "point_panoramica": {
      const L = await listaPoint();
      const [lead, ev, mod, SC] = await Promise.all([
        db("GET", "point_lead?select=point_id,tipo,stato,creato_il&order=creato_il.desc&limit=20000"),
        db("GET", "point_eventi?select=point_id,tipo,il,dettaglio&il=gte." + enc(iso(30 * 864e5)) + "&limit=50000"),
        db("GET", "point_modifiche?select=point_id&stato=eq.in_attesa"),
        db("GET", "point_scheda?select=*"),
      ]);
      const da7 = iso(7 * 864e5);
      return { status: "success", point: L.map((l: J) => {
        const ld = lead.filter((x: J) => x.point_id === l.id), e = ev.filter((x: J) => x.point_id === l.id);
        const perTipo: J = {}; ld.forEach((x: J) => { const k = TIPI[x.tipo] || x.tipo; perTipo[k] = (perTipo[k] || 0) + 1; });
        const perStato: J = {}; ld.forEach((x: J) => perStato[x.stato] = (perStato[x.stato] || 0) + 1);
        const ali = e.filter((x: J) => /^alison_(pagina|xdisk)$/.test(x.tipo));
        return { id: l.id, nome: l.nome, nome_point: l.nome_point || (l.nome + " Point"), stato: l.stato, alison: "Alison-" + l.alison_num, alison_attiva: !!l.anthropic_key, istruzioni: l.alison_istruzioni || "", protetta: !!l.xdisk_hash, ultimo_accesso: l.xdisk_ultimo_accesso, citta: l.citta,
          visite7: e.filter((x: J) => x.tipo === "visita" && x.il >= da7).length, visite30: e.filter((x: J) => x.tipo === "visita").length,
          contatti: ld.length, contatti7: ld.filter((x: J) => x.creato_il >= da7).length, perTipo, perStato,
          alison30: ali.length, alisonUsd30: Math.round(ali.reduce((s: number, x: J) => s + (Number(x.dettaglio && x.dettaglio.usd) || 0), 0) * 100) / 100,
          azioniCrm30: e.filter((x: J) => x.tipo === "crm").length, modificheInAttesa: mod.filter((x: J) => x.point_id === l.id).length,
          scheda: SC.find((x: J) => x.point_id === l.id) || null, pacchetto: l.pacchetto || "tutto", creato_il: l.creato_il };
      }) };
    }
    case "point_dettaglio": {
      const id = slug(b.id);
      const [contatti, eventi, modifiche] = await Promise.all([
        db("GET", "point_lead?select=*&point_id=eq." + enc(id) + "&order=creato_il.desc&limit=500"),
        db("GET", "point_eventi?select=tipo,il,dettaglio&point_id=eq." + enc(id) + "&tipo=neq.visita&order=il.desc&limit=60"),
        db("GET", "point_modifiche?select=*&point_id=eq." + enc(id) + "&order=creato_il.desc&limit=30"),
      ]);
      const [scheda, diario, leaderRiga] = await Promise.all([
        db("GET", "point_scheda?select=*&point_id=eq." + enc(id)),
        db("GET", "point_lead_attivita?select=*&point_id=eq." + enc(id) + "&order=il.desc&limit=300"),
        db("GET", "leader?select=id,nome,nome_point,stato,titolo,bio,storia,foto_url,video_url,luxury_url,vetrina_url,email_lavoro,classroom_il,citta,whatsapp,email_pubblica,social,frase,orari,eventi,galleria,accento,testo_conferenza,codice_accettato_il&id=eq." + enc(id)),
      ]);
      return { status: "success", contatti, eventi, modifiche, scheda: scheda[0] || null, diario, leader: leaderRiga[0] || null };
    }
    case "point_istruzioni": await db("PATCH", "leader?id=eq." + enc(slug(b.id)), { alison_istruzioni: String(b.testo || "").slice(0, 4000) || null }, "return=minimal"); return { status: "success" };
    case "point_reset_password": await db("PATCH", "leader?id=eq." + enc(slug(b.id)), { xdisk_hash: null, xdisk_impostata_il: null }, "return=minimal"); await db("DELETE", "xdisk_sessioni?point_id=eq." + enc(slug(b.id)), undefined, "return=minimal"); return { status: "success" };
    case "point_lead_ceo": return leadAggiorna(null, b, "CEO");
    case "point_modifica_esito": {
      const m = (await db("GET", "point_modifiche?select=*&id=eq." + Number(b.mid)))[0];
      if (!m || m.stato !== "in_attesa") return { status: "error", message: "Modifica non trovata o già decisa" };
      if (b.esito === "approvata") {
        const p: J = {}; CAMPI_PROPOSTA.forEach((k) => { if (m.campi[k] !== undefined) p[k] = m.campi[k] === "" ? null : m.campi[k]; });
        if (p.video_url && !/^(https:\/\/|\/media\/)/.test(p.video_url)) delete p.video_url;
        if (p.foto_url && !/^https:\/\//.test(p.foto_url)) delete p.foto_url;
        if (p.social) { const so: J = {}; ["instagram", "facebook", "tiktok", "youtube", "linkedin"].forEach((k) => { const v = String((p.social || {})[k] || ""); if (/^https:\/\//.test(v)) so[k] = v; }); p.social = so; }
        p.aggiornato_il = new Date().toISOString();
        await db("PATCH", "leader?id=eq." + enc(m.point_id), p, "return=minimal");
      }
      await db("PATCH", "point_modifiche?id=eq." + m.id, { stato: b.esito === "approvata" ? "approvata" : "rifiutata", deciso_il: new Date().toISOString() }, "return=minimal");
      await evento(m.point_id, "proposta_" + (b.esito === "approvata" ? "approvata" : "rifiutata"));
      return { status: "success" };
    }
    case "acad_dati": {
      const L = await listaPoint();
      const [C, nl, ap, classi, elementi, P] = await Promise.all([
        calcolaAcademy(L), db("GET", "point_messaggi?select=point_id&da=eq.corsista&letto_il=is.null&limit=5000"),
        db("GET", "point_eventi?select=point_id,dettaglio,il&tipo=eq.apre&il=gte." + enc(iso(7 * 864e5)) + "&order=il.desc&limit=5000"),
        db("GET", "academy_classi?select=*&order=nome.asc"), db("GET", "academy_elementi?select=*&order=creato_il.desc&limit=1000"), pacchetti(),
      ]);
      return { status: "success", voci: VOCI, metriche: METRICHE, pacchetti: P, classi, elementi, point: L.map((l: J) => {
        const a = C[l.id] || {}, mie = ap.filter((x: J) => x.point_id === l.id);
        return { id: l.id, nome: l.nome, nome_point: l.nome_point || (l.nome + " Point"), stato: l.stato, alison: "Alison-" + l.alison_num, pacchetto: l.pacchetto || "tutto", voci: l.voci || {}, vociOra: vociAttive(l), classe_id: l.classe_id, stato_percorso: l.stato_percorso || "attivo", nota_ceo: l.nota_ceo || "", ultimo_accesso: l.xdisk_ultimo_accesso, ruolo: l.ruolo || "corsista", abbonamento: l.abbonamento || null, passi: Array.isArray(l.passi) ? l.passi : null, passi_fatti: l.passi_fatti || {},
          semaforo: a.semaforo, motivi: a.motivi || [], elementi: a.elementi || [], nonLetti: nl.filter((x: J) => x.point_id === l.id).length, aperture7: mie.length,
          ultimeAperture: mie.slice(0, 8).map((x: J) => ({ il: x.il, cosa: (x.dettaglio && (x.dettaglio.voce || x.dettaglio.titolo || ("materiale " + x.dettaglio.elemento))) || "" })) };
      }) };
    }
    case "acad_point": {
      const p: J = {}, P = await pacchetti();
      if (b.pacchetto !== undefined) { if (!P[b.pacchetto]) return { status: "error", message: "Pacchetto non trovato" }; p.pacchetto = b.pacchetto; if (b.applica !== false) p.voci = await vociDaPacchetto(b.pacchetto); }
      if (b.voci !== undefined) { const v: J = {}; VOCI.forEach((k) => { const x = b.voci[k] || {}; v[k] = { on: !!x.on }; if (/^\d{4}-\d{2}-\d{2}$/.test(x.da || "")) v[k].da = x.da; if (/^\d{4}-\d{2}-\d{2}$/.test(x.a || "")) v[k].a = x.a; }); p.voci = v; }
      if (b.classe_id !== undefined) p.classe_id = b.classe_id ? Number(b.classe_id) : null;
      if (b.stato_percorso !== undefined) { if (!["attivo", "sospeso", "chiuso"].includes(b.stato_percorso)) return { status: "error", message: "Stato non valido" }; p.stato_percorso = b.stato_percorso; }
      if (b.nota_ceo !== undefined) p.nota_ceo = String(b.nota_ceo || "").slice(0, 2000) || null;
      if (b.ruolo !== undefined) { if (!["corsista", "aspirante", "leader"].includes(b.ruolo)) return { status: "error", message: "Ruolo non valido" }; p.ruolo = b.ruolo; }
      if (b.abbonamento !== undefined) { const a = b.abbonamento; p.abbonamento = a && ["lancio", "enterprise"].includes(a.piano) ? { piano: a.piano, prezzo: a.piano === "lancio" ? 29.9 : 34, dal: /^\d{4}-\d{2}-\d{2}$/.test(a.dal || "") ? a.dal : oggi(), al: /^\d{4}-\d{2}-\d{2}$/.test(a.al || "") ? a.al : null } : null; }
      if (b.passi !== undefined) p.passi = Array.isArray(b.passi) ? b.passi.map((x: unknown) => String(x).replace(/[^a-z0-9_]/g, "").slice(0, 40)).filter(Boolean).slice(0, 100) : null;
      if (!Object.keys(p).length) return { status: "error", message: "Niente da salvare" };
      const ids = (Array.isArray(b.ids) ? b.ids : [b.id]).map(slug);
      for (const x of ids) await db("PATCH", "leader?id=eq." + enc(x), p, "return=minimal");
      if (b.avvisa && (p.passi !== undefined || p.ruolo || p.abbonamento !== undefined)) await db("POST", "point_messaggi", ids.map((x: string) => ({ point_id: x, da: "ceo", testo: String(b.avvisa_testo || "🚀 Nella tua X-DISK sono pronti i tuoi «Primi passi»: aprili dal menu e segui le voci in ordine.").slice(0, 2000) })), "return=minimal");
      return { status: "success" };
    }
    case "acad_classe": {
      if (b.elimina) { await db("PATCH", "leader?classe_id=eq." + Number(b.id), { classe_id: null }, "return=minimal"); await db("DELETE", "academy_classi?id=eq." + Number(b.id), undefined, "return=minimal"); return { status: "success" }; }
      const r = { nome: String(b.nome || "").trim().slice(0, 80), descrizione: String(b.descrizione || "").slice(0, 1000) || null };
      if (r.nome.length < 2) return { status: "error", message: "Scrivi il nome della classe." };
      let id = Number(b.id);
      if (id) await db("PATCH", "academy_classi?id=eq." + id, r, "return=minimal"); else id = (await db("POST", "academy_classi", [r], "return=representation"))[0].id;
      if (Array.isArray(b.membri)) { await db("PATCH", "leader?classe_id=eq." + id, { classe_id: null }, "return=minimal"); for (const x of b.membri.map(slug)) await db("PATCH", "leader?id=eq." + enc(x), { classe_id: id }, "return=minimal"); }
      return { status: "success", id };
    }
    case "acad_doc_carica": return caricaDoc(b, "kit");
    case "gruppi_lista": {
      const G = await db("GET", "gruppi?select=*&order=ordine.asc,id.asc");
      const [M, U] = await Promise.all([db("GET", "gruppi_membri?select=gruppo_id,point_id,ruolo&limit=50000"), db("GET", "gruppi_msg?select=gruppo_id,da,creato_il&order=id.desc&limit=5000")]);
      return { status: "success", gruppi: G.map((g: J) => { const um = U.filter((x: J) => +x.gruppo_id === +g.id);
        return { ...g, membri: M.filter((x: J) => +x.gruppo_id === +g.id).length, moderatori: M.filter((x: J) => +x.gruppo_id === +g.id && x.ruolo === "moderatore").length,
          ultimo: um[0] ? um[0].creato_il : null, nonLetti: um.filter((x: J) => x.da !== "ceo" && (!g.ceo_letto_il || x.creato_il > g.ceo_letto_il)).length }; }) };
    }
    case "gruppo_salva": {
      const id = Number(b.id);
      if (b.elimina) { if (!id) return { status: "error", message: "Gruppo non trovato" }; await db("DELETE", "gruppi?id=eq." + id, undefined, "return=minimal"); return { status: "success" }; }
      const r: J = { nome: String(b.nome || "").trim().slice(0, 80), descrizione: String(b.descrizione || "").trim().slice(0, 600) || null, icona: String(b.icona || "👥").slice(0, 4) || "👥",
        chi_scrive: CHI_SCRIVE.includes(b.chi_scrive) ? b.chi_scrive : "tutti", media: b.media !== false, attivo: b.attivo !== false };
      if (r.nome.length < 2) return { status: "error", message: "Scrivi il nome del gruppo." };
      if (id) await db("PATCH", "gruppi?id=eq." + id, r, "return=minimal");
      else { const n = (await db("GET", "gruppi?select=ordine&order=ordine.desc&limit=1"))[0]; r.ordine = (n ? n.ordine : 0) + 1; return { status: "success", id: (await db("POST", "gruppi", [r], "return=representation"))[0].id }; }
      return { status: "success", id };
    }
    case "gruppo_membri": {
      const id = Number(b.id); if (!(await db("GET", "gruppi?select=id&id=eq." + id)).length) return { status: "error", message: "Gruppo non trovato" };
      const agg = (Array.isArray(b.aggiungi) ? b.aggiungi : []).map(slug).filter(Boolean), tog = (Array.isArray(b.togli) ? b.togli : []).map(slug).filter(Boolean);
      if (agg.length) await db("POST", "gruppi_membri?on_conflict=gruppo_id,point_id", agg.map((p: string) => ({ gruppo_id: id, point_id: p })), "resolution=ignore-duplicates,return=minimal");
      for (const p of tog) await db("DELETE", "gruppi_membri?gruppo_id=eq." + id + "&point_id=eq." + enc(p), undefined, "return=minimal");
      if (b.point && (b.ruolo || b.silenziato !== undefined)) { const q: J = {}; if (["membro", "moderatore"].includes(b.ruolo)) q.ruolo = b.ruolo; if (b.silenziato !== undefined) q.silenziato = !!b.silenziato;
        await db("PATCH", "gruppi_membri?gruppo_id=eq." + id + "&point_id=eq." + enc(slug(b.point)), q, "return=minimal"); }
      if (agg.length) { const g = (await db("GET", "gruppi?select=nome&id=eq." + id))[0]; await db("POST", "point_messaggi", agg.map((p: string) => ({ point_id: p, da: "ceo", testo: "👥 Ti ho aggiunto al gruppo «" + g.nome + "». Lo trovi nella tua X-DISK, alla voce «👥 Gruppi»." })), "return=minimal"); }
      return { status: "success", aggiunti: agg.length, tolti: tog.length };
    }
    case "gruppo_chat": {
      const id = Number(b.id); const c = await chatGruppo(id, true, b.prima);
      if (!b.prima) await db("PATCH", "gruppi?id=eq." + id, { ceo_letto_il: new Date().toISOString() }, "return=minimal");
      return { status: "success", ...c };
    }
    case "gruppo_scrivi": {
      const id = Number(b.id), t = String(b.testo || "").trim().slice(0, 4000), al = allegatoOk(b.allegato);
      if (!t && !al) return { status: "error", message: "Scrivi un messaggio." };
      await db("POST", "gruppi_msg", [{ gruppo_id: id, da: "ceo", testo: t || null, allegato: al ? { ...al, mime: String((b.allegato || {}).mime || "") } : null, fissato: !!b.fissa }], "return=minimal");
      await db("PATCH", "gruppi?id=eq." + id, { ceo_letto_il: new Date().toISOString() }, "return=minimal");
      return { status: "success" };
    }
    case "gruppo_msg": {
      const id = Number(b.msg_id);
      if (b.elimina) { await db("DELETE", "gruppi_msg?id=eq." + id, undefined, "return=minimal"); return { status: "success" }; }
      const p: J = {}; if (b.nascondi !== undefined) { p.nascosto = !!b.nascondi; p.nascosto_da = b.nascondi ? "ceo" : null; } if (b.fissa !== undefined) p.fissato = !!b.fissa;
      if (!Object.keys(p).length) return { status: "error", message: "Niente da fare" };
      await db("PATCH", "gruppi_msg?id=eq." + id, p, "return=minimal"); return { status: "success" };
    }
    case "point_rubrica": {
      const L = await listaPoint();
      const [lead, C, EL] = await Promise.all([db("GET", "point_lead?select=point_id,creato_il&limit=50000"), classiClassroom(), db("GET", "academy_elementi?select=id,tipo,titolo,kit&order=id.desc&limit=500")]);
      const da7 = iso(7 * 864e5);
      return { status: "success", classroom: C, elementi: EL, point: L.map((l: J) => { const ld = lead.filter((x: J) => x.point_id === l.id);
        return { id: l.id, nome: l.nome, nome_point: l.nome_point || (l.nome + " Point"), stato: l.stato, ruolo: l.ruolo || "corsista", pacchetto: l.pacchetto || "tutto", classe_id: l.classe_id,
          abbonamento: l.abbonamento || null, email_lavoro: l.email_lavoro || null, classroom_il: l.classroom_il || null, whatsapp: l.whatsapp || null, email_pubblica: l.email_pubblica || null, citta: l.citta || null,
          crm_copia: !!(l.passi_fatti && l.passi_fatti.crm_copia), contatti: ld.length, contatti7: ld.filter((x: J) => x.creato_il >= da7).length, ultimo: ld.reduce((m: string, x: J) => x.creato_il > m ? x.creato_il : m, "") || null, ultimo_accesso: l.xdisk_ultimo_accesso, creato_il: l.creato_il };
      }) };
    }
    case "point_rubrica_salva": {
      const id = slug(b.id), p: J = {};
      if (b.email_lavoro !== undefined) { const em = String(b.email_lavoro || "").trim().toLowerCase(); if (em && !emailOk(em)) return { status: "error", message: "Email non valida" }; p.email_lavoro = em || null; }
      if (b.classroom !== undefined) p.classroom_il = b.classroom ? new Date().toISOString() : null;
      if (!Object.keys(p).length) return { status: "error", message: "Niente da salvare" };
      await db("PATCH", "leader?id=eq." + enc(id), p, "return=minimal");
      return { status: "success" };
    }
    case "point_classroom": {
      if (b.classi && typeof b.classi === "object") {
        const v: J = Object.assign({}, await classiClassroom());
        ["corsista", "aspirante", "leader", "prova", "base", "gold", "premium", "enterprise", "senza"].forEach((k) => { if (!(k in b.classi)) return; const c = b.classi[k] || {}; const link = String(c.link || "").trim();
          v[k] = { nome: String(c.nome || "").trim().slice(0, 80), codice: String(c.codice || "").trim().replace(/[^A-Za-z0-9]/g, "").slice(0, 12), link: /^https:\/\/classroom\.google\.com\//.test(link) ? link.slice(0, 300) : "", gruppo: emailOk(c.gruppo) ? String(c.gruppo).trim().toLowerCase() : "" }; });
        await db("POST", "impostazioni?on_conflict=chiave", [{ chiave: "classroom_classi", valore: v }], "resolution=merge-duplicates,return=minimal");
        return { status: "success", classi: v };
      }
      return { status: "success", classi: await classiClassroom() };
    }
    case "point_sponsor": {
      if (b.kit && typeof b.kit === "object") {
        const k = b.kit, vecchio = await sponsorKit();
        const testo = String(k.testo || "").trim().slice(0, 2000), tA = String(k.titolo_annuncio || "").trim().slice(0, 80);
        if (k.attiva && (!testo || !(Array.isArray(k.media) && k.media.length))) return { status: "error", message: "Per mandarla ai Point servono il testo e almeno un'immagine o un video." };
        const vietata = (testo + " " + tA).match(PAROLE_VIETATE);
        if (k.attiva && vietata) return { status: "error", message: "Nel testo c'è «" + vietata[0] + "»: niente promesse di guadagno o reclutamento (Meta e le regole Suprema non lo permettono). Correggi e riprova." };
        const media = (Array.isArray(k.media) ? k.media : []).filter((m: J) => /^https:\/\//.test(String(m.url || ""))).slice(0, 6).map((m: J) => ({ url: String(m.url).slice(0, 400), tipo: /\.(mp4|mov)(\?|$)/i.test(m.url) ? "video" : "foto" }));
        const v: J = { attiva: !!k.attiva, titolo: String(k.titolo || "").trim().slice(0, 80) || "Sponsorizzata", testo, titolo_annuncio: tA, pulsante: String(k.pulsante || "Scopri di più").slice(0, 30), media,
          budget: Math.max(1, Math.min(100, Number(k.budget) || 5)), giorni: Math.max(1, Math.min(60, Math.round(Number(k.giorni) || 7))), pubblico: String(k.pubblico || "").trim().slice(0, 500), ia: !!k.ia,
          ruoli: (Array.isArray(k.ruoli) ? k.ruoli : []).filter((r: string) => ["corsista", "aspirante", "leader"].indexOf(r) > -1) };
        const cambiata = ["testo", "titolo_annuncio", "pulsante"].some((x) => v[x] !== vecchio[x]) || JSON.stringify(v.media) !== JSON.stringify(vecchio.media || []);
        v.versione = (Number(vecchio.versione) || 0) + (cambiata || !vecchio.versione ? 1 : 0);
        v.il = cambiata || !vecchio.il ? new Date().toISOString() : vecchio.il;
        await db("POST", "impostazioni?on_conflict=chiave", [{ chiave: "sponsor_point", valore: v }], "resolution=merge-duplicates,return=minimal");
        b.kit = null; if (v.attiva && (!vecchio.attiva || cambiata)) await avvisaCeo("📣 Sponsorizzata «" + escTg(v.titolo) + "» mandata ai Point.");
      }
      const [k, ev, P] = await Promise.all([sponsorKit(), db("GET", "point_eventi?select=point_id,il,dettaglio&tipo=eq.sponsor_avviata&order=il.desc&limit=500"), db("GET", "leader?select=id,nome,nome_point,ruolo")]);
      const nomi: J = {}; P.forEach((x: J) => nomi[x.id] = x.nome_point || x.nome);
      return { status: "success", kit: k, avviate: ev.map((e: J) => ({ point_id: e.point_id, nome: nomi[e.point_id] || e.point_id, il: e.il, ...(e.dettaglio || {}) })), point: P.length };
    }
    case "point_cerca": {
      const q = String(b.q || "").trim().replace(/[%,()*]/g, " ").slice(0, 60), pid = b.point ? slug(b.point) : "";
      if (pid && q.length < 2) { const r = await db("GET", "point_lead?select=id,point_id,tipo,nome,email,telefono,messaggio,stato,creato_il,consenso&point_id=eq." + enc(pid) + "&order=creato_il.desc&limit=500"); return { status: "success", contatti: r.map((x: J) => ({ ...x, tipoNome: TIPI[x.tipo] || x.tipo })) }; }
      if (q.length < 2) return { status: "success", contatti: [] };
      const t = q.replace(/[^0-9]/g, ""), like = enc("*" + q + "*");
      const or = "(nome.ilike." + like + ",email.ilike." + like + (t.length >= 4 ? ",telefono.ilike." + enc("*" + t.slice(-9) + "*") : "") + ")";
      const r = await db("GET", "point_lead?select=id,point_id,tipo,nome,email,telefono,messaggio,stato,creato_il,consenso&or=" + or + (pid ? "&point_id=eq." + enc(pid) : "") + "&order=creato_il.desc&limit=200");
      return { status: "success", contatti: r.map((x: J) => ({ ...x, tipoNome: TIPI[x.tipo] || x.tipo })) };
    }
    case "point_assegna": {
      const el = (await db("GET", "academy_elementi?select=id,destinatari,titolo&id=eq." + Number(b.elemento_id)))[0];
      if (!el) return { status: "error", message: "Elemento non trovato" };
      const nuovi = (Array.isArray(b.point) ? b.point : []).map(slug).filter(Boolean); if (!nuovi.length) return { status: "error", message: "Spunta almeno un Point." };
      const d = el.destinatari || {}; const pts = Array.from(new Set([...(d.point || []), ...nuovi]));
      await db("PATCH", "academy_elementi?id=eq." + el.id, { destinatari: { tutti: !!d.tutti, point: pts, classi: d.classi || [], pacchetti: d.pacchetti || [] }, attivo: true }, "return=minimal");
      return { status: "success", titolo: el.titolo, aggiunti: nuovi.length };
    }
    case "acad_elemento": {
      const id = Number(b.id);
      if (b.elimina) { await db("DELETE", "academy_elementi?id=eq." + id, undefined, "return=minimal"); return { status: "success" }; }
      const tipi = ["documento", "modulo", "scheda", "invito", "link", "video", "compito", "obiettivo"];
      const r: J = { tipo: String(b.tipo || ""), titolo: String(b.titolo || "").trim().slice(0, 160), testo: String(b.testo || "").slice(0, 5000) || null, url: String(b.url || "").trim() || null,
        metrica: b.tipo === "obiettivo" ? (METRICHE[b.metrica] ? b.metrica : "manuale") : null, soglia: b.tipo === "obiettivo" && Number(b.soglia) > 0 ? Math.round(Number(b.soglia)) : null,
        da: /^\d{4}-\d{2}-\d{2}$/.test(b.da || "") ? b.da : null, scadenza: /^\d{4}-\d{2}-\d{2}$/.test(b.scadenza || "") ? b.scadenza : null,
        kit: String(b.kit || "").trim().slice(0, 80) || null, ordine: Math.max(0, Math.round(Number(b.ordine) || 0)) };
      if (b.attivo !== undefined || !id) r.attivo = b.attivo !== false;
      if (Array.isArray(b.campi)) r.campi = b.campi.slice(0, 30).map((c: J, i: number) => ({ k: "q" + (i + 1), l: String(c.l || "").slice(0, 300), t: ["testo", "lungo", "scelta", "si_no", "data"].includes(c.t) ? c.t : "lungo", ...(Array.isArray(c.o) && c.o.length ? { o: c.o.slice(0, 20).map((x: unknown) => String(x).slice(0, 100)) } : {}) })).filter((c: J) => c.l);
      if ((r.tipo === "modulo" || r.tipo === "scheda") && Array.isArray(r.campi) && !r.campi.length) r.campi = null;
      if (!tipi.includes(r.tipo)) return { status: "error", message: "Tipo non valido" };
      if (r.titolo.length < 2) return { status: "error", message: "Scrivi il titolo." };
      if (r.url && !/^(https:\/\/|\/|#[a-z]+$)/.test(r.url)) return { status: "error", message: "Il link deve iniziare con https:// oppure /" };
      const d = b.destinatari || {};
      r.destinatari = { tutti: !!d.tutti, point: (d.point || []).map(slug), classi: (d.classi || []).map(Number), pacchetti: (d.pacchetti || []).map(String) };
      if (!r.destinatari.tutti && !r.destinatari.point.length && !r.destinatari.classi.length && !r.destinatari.pacchetti.length) return { status: "error", message: "Scegli a chi darlo (tutti, Point, classi o pacchetti)." };
      if (id) await db("PATCH", "academy_elementi?id=eq." + id, r, "return=minimal"); else await db("POST", "academy_elementi", [r], "return=minimal");
      return { status: "success" };
    }
    case "acad_pacchetti": {
      const v = b.valore || {}; if (typeof v !== "object" || !Object.keys(v).length) return { status: "error", message: "Pacchetti non validi" };
      await db("POST", "impostazioni?on_conflict=chiave", [{ chiave: "academy_pacchetti", valore: v, aggiornato_il: new Date().toISOString() }], "resolution=merge-duplicates,return=minimal");
      return { status: "success" };
    }
    case "acad_msg": {
      const t = String(b.testo || "").trim().slice(0, 4000); if (!t) return { status: "error", message: "Scrivi il messaggio." };
      const ids = await destinatariIds(b.destinatari); if (!ids.length) return { status: "error", message: "Nessun Point tra i destinatari." };
      const allegato = allegatoOk(b.allegato);
      await db("POST", "point_messaggi", ids.map((x: string) => ({ point_id: x, da: "ceo", testo: t, allegato })), "return=minimal");
      return { status: "success", inviati: ids.length };
    }
    case "point_crea": {
      const nome = String(b.nome || "").trim().slice(0, 80), id = slug(b.id || nome);
      if (nome.length < 3 || id.length < 3) return { status: "error", message: "Scrivi il nome (almeno 3 lettere)." };
      if ((await db("GET", "leader?select=id&id=eq." + enc(id))).length) return { status: "error", message: "Esiste già un Point con indirizzo «" + id + "»." };
      const nb = nome.split(/\s*(?:&|\se\s)\s*/).map((x) => x.trim().split(" ")[0]).filter(Boolean).join(" & "), piu = /&|\se\s/.test(nome);
      const P = await pacchetti(), pk = P[b.pacchetto] ? b.pacchetto : "tutto";
      await db("POST", "leader", [{ id, nome, stato: "bozza", nome_point: nome + " Point", titolo: "Leader della community Suprema Future X", frase: "Insieme guidiamo il nostro domani.",
        bio: (piu ? "Ciao, siamo " + nb + ". Facciamo" : "Ciao, sono " + nb + ". Faccio") + " parte della community Suprema Future X.\n\nIn questa pagina trovi la Suprema Academy con i suoi percorsi, la Presidenza, Alison, la Suprema Gold Card e le promozioni in corso.\n\nSe vuoi conoscere Suprema Future X, prenota la conferenza gratuita su Google Meet " + (piu ? "con noi" : "con me") + " e con il CEO Giuliano Caratelli.",
        citta: String(b.citta || "").trim() || null, corsista_id: b.corsista_id ? Number(b.corsista_id) : null }], "return=minimal");
      await db("PATCH", "leader?id=eq." + enc(id), { pacchetto: pk, voci: await vociDaPacchetto(pk), classe_id: b.classe_id ? Number(b.classe_id) : null }, "return=minimal");
      await db("POST", "point_scheda", [{ point_id: id, campi: {}, stato: "compilazione" }], "resolution=ignore-duplicates,return=minimal");
      const l = (await leader(id))!;
      const xd = "https://supremafuturex.com/xdisk/?n=" + id;
      return { status: "success", id, alison: "Alison-" + l.alison_num, xdisk: xd,
        messaggio: "Ciao " + nb + "! 👋\nÈ pronta la tua X-DISK, lo spazio di lavoro del tuo Suprema Point di Suprema Future X.\n\n1) Apri questo link: " + xd + "\n2) Imposta subito la tua password (sezione 🔒 Accesso)\n3) Segui i passi in «🎓 Academy» e compila «📝 La mia pagina»: quando invii i dati definitivi, la Presidenza prepara la tua pagina e te la mostra prima di metterla online.\n\nPer qualsiasi cosa scrivici nella sezione «📨 Dalla Presidenza».\nLa Presidenza di Suprema Future X" };
    }
    case "point_scheda_applica": {
      const id = slug(b.id), sc = (await db("GET", "point_scheda?select=*&point_id=eq." + enc(id)))[0], l = await leader(id);
      if (!l) return { status: "error", message: "Point non trovato" };
      if (!b.solo_pubblica) {
        if (!sc || !sc.campi || !Object.keys(sc.campi).length) return { status: "error", message: "Il corsista non ha ancora inviato i dati." };
        const p = schedaInLeader(sc.campi); p.aggiornato_il = new Date().toISOString();
        if (sc.campi.codice_accettato) { const cr = (await db("GET", "leader?select=codice_accettato_il&id=eq." + enc(id)))[0]; if (!cr.codice_accettato_il) p.codice_accettato_il = new Date().toISOString(); }
        await db("PATCH", "leader?id=eq." + enc(id), p, "return=minimal");
      }
      const ora = new Date().toISOString();
      if (b.pubblica) {
        const cr = (await db("GET", "leader?select=codice_accettato_il,bio&id=eq." + enc(id)))[0];
        if (!cr.codice_accettato_il) return { status: "error", message: "Manca l'accettazione del Codice del Leader: la bozza è salvata ma non va online." };
        await db("PATCH", "leader?id=eq." + enc(id), { stato: "attiva" }, "return=minimal");
        await db("POST", "point_scheda?on_conflict=point_id", [{ point_id: id, stato: "pubblicata", pubblicata_il: ora, ...(b.solo_pubblica ? {} : { bozza_il: ora }) }], "resolution=merge-duplicates,return=minimal");
        await db("POST", "point_messaggi", [{ point_id: id, da: "ceo", testo: "🎉 La tua pagina è online: https://supremafuturex.com/point/" + id + "\nCondividila dalla sezione «🔗 Materiali»." }], "return=minimal");
        await evento(id, "pagina_pubblicata");
      } else {
        await db("POST", "point_scheda?on_conflict=point_id", [{ point_id: id, stato: l.stato === "attiva" ? "pubblicata" : "bozza_creata", bozza_il: ora, ...(l.stato === "attiva" ? { pubblicata_il: ora } : {}) }], "resolution=merge-duplicates,return=minimal");
        await evento(id, l.stato === "attiva" ? "pagina_aggiornata" : "bozza_creata");
      }
      return { status: "success" };
    }
    case "point_scheda_rimanda": {
      const id = slug(b.id), nota = String(b.nota || "").trim().slice(0, 2000);
      if (!nota) return { status: "error", message: "Scrivi cosa deve sistemare." };
      await db("POST", "point_scheda?on_conflict=point_id", [{ point_id: id, stato: "da_rivedere", nota_ceo: nota }], "resolution=merge-duplicates,return=minimal");
      await db("POST", "point_messaggi", [{ point_id: id, da: "ceo", testo: "📝 Sui dati della tua pagina: " + nota + "\nSistema in «📝 La mia pagina» e invia di nuovo." }], "return=minimal");
      return { status: "success" };
    }
    case "acad_kit_invia": {
      const kit = String(b.kit || ""); if (!kit) return { status: "error", message: "Kit non indicato" };
      const p: J = { attivo: b.spegni ? false : true, bozza_ia: false };
      if (!b.spegni && b.avvisa !== false) p.da = oggi();
      const d = b.destinatari;
      if (d && (d.tutti || (d.point || []).length || (d.classi || []).length || (d.pacchetti || []).length)) p.destinatari = { tutti: !!d.tutti, point: (d.point || []).map(slug), classi: (d.classi || []).map(Number), pacchetti: (d.pacchetti || []).map(String) };
      await db("PATCH", "academy_elementi?kit=eq." + enc(kit), p, "return=minimal");
      if (!b.spegni && b.avvisa !== false) {
        const el = (await db("GET", "academy_elementi?select=destinatari&kit=eq." + enc(kit) + "&limit=1"))[0];
        const ids = el ? await destinatariIds(el.destinatari) : [];
        if (ids.length) await db("POST", "point_messaggi", ids.map((x: string) => ({ point_id: x, da: "ceo", testo: "📦 Nuovo nella tua X-DISK: «" + kit + "». Lo trovi in «🎓 Academy»: segui i passi in ordine." })), "return=minimal");
        return { status: "success", inviati: ids.length };
      }
      return { status: "success" };
    }
    case "acad_thread": {
      const id = slug(b.id);
      await db("PATCH", "point_messaggi?point_id=eq." + enc(id) + "&da=eq.corsista&letto_il=is.null", { letto_il: new Date().toISOString() }, "return=minimal");
      return { status: "success", messaggi: (await db("GET", "point_messaggi?select=*&point_id=eq." + enc(id) + "&order=creato_il.desc&limit=200")).reverse() };
    }
  }
  return { status: "error", message: "Azione non riconosciuta" };
}

/* ---------------- Tally → CRM del Point (contatti con utm_source=point) ---------------- */
async function tally(req: Request, raw: string) {
  if (TALLY_SECRET) { // se la Presidenza imposta una firma in Tally, viene controllata
    const firma = req.headers.get("tally-signature") || "";
    const k = await crypto.subtle.importKey("raw", new TextEncoder().encode(TALLY_SECRET), { name: "HMAC", hash: "SHA-256" }, false, ["sign"]);
    const atteso = btoa(String.fromCharCode(...new Uint8Array(await crypto.subtle.sign("HMAC", k, new TextEncoder().encode(raw)))));
    if (firma !== atteso) return new Response("firma", { status: 401 });
  }
  const j = JSON.parse(raw), d = j.data || {}, F: J[] = d.fields || [];
  const OK = new Response(JSON.stringify({ ok: true }), { headers: { "content-type": "application/json" } });
  const val = (x: J) => Array.isArray(x.value) ? x.value.map((v: unknown) => { if (v && typeof v === "object") return String((v as J).url || (v as J).name || ""); const o = (x.options || []).find((p: J) => p.id === v); return o ? o.text : v; }).join(", ") : String(x.value ?? "");
  const cerca = (re: RegExp, tipo?: string) => { const x = F.find((f) => (tipo && f.type === tipo) || re.test(String(f.label || ""))); return x ? val(x) : ""; };
  if (j.eventType === "FORM_RESPONSE" && d.responseId && d.formId === "Qo5bWk") return await tallyDatiPoint(d, F, val, OK);
  if (j.eventType !== "FORM_RESPONSE" || !d.responseId || !["xVM4AJ", "yXJYE4", "9N7Q21", "rDPXQR", "gbdRgM", "J1z7BY", "xVMez9"].includes(d.formId)) return OK;
  const src = cerca(/^utm_source$/i), camp = cerca(/^utm_campaign$/i);
  if (!/^point$/i.test(src) || !camp) return new Response(JSON.stringify({ ok: true, ignorato: true }), { headers: { "content-type": "application/json" } });
  const pid = slug(camp.split("__")[0]); const l = await leader(pid);
  if (!l) return new Response(JSON.stringify({ ok: true, ignorato: true }), { headers: { "content-type": "application/json" } });
  const ora = await db("GET", "point_lead?select=id&point_id=eq." + enc(l.id) + "&creato_il=gte." + enc(iso(3600e3)) + "&limit=60");
  if (ora.length >= 50) return OK; // protezione da invii anomali
  const TF: J = { xVM4AJ: "CONFERENZA", yXJYE4: "NEWSLETTER", "9N7Q21": "FEEDBACK", rDPXQR: "PROVA_GRATUITA", gbdRgM: "GOLD_CARD_FEDELTA", J1z7BY: "PROMO_ECOMMERCE", xVMez9: "CORSO_ACADEMY" };
  const nome = [cerca(/^nome( e cognome)?\b|^name/i), cerca(/^cognome/i)].filter(Boolean).join(" ").trim() || cerca(/nome/i);
  const altri = F.filter((f) => f.type !== "HIDDEN_FIELDS" && !/utm_|nome|cognome|email|telefono|whatsapp|cellulare|consenso|privacy/i.test(String(f.label || "")) && val(f)).map((f) => f.label + ": " + val(f)).join(" · ");
  await db("POST", "point_lead?on_conflict=rif", [{ point_id: l.id, tipo: TF[d.formId] || "CONFERENZA", nome: nome.slice(0, 120), email: cerca(/e-?mail/i, "INPUT_EMAIL").slice(0, 160), telefono: cerca(/telefono|whatsapp|cellulare/i, "INPUT_PHONE_NUMBER").slice(0, 30), messaggio: altri.slice(0, 500), rif: "tally-" + String(d.responseId).slice(0, 60) }], "resolution=ignore-duplicates,return=minimal");
  return new Response(JSON.stringify({ ok: true }), { headers: { "content-type": "application/json" } });
}


/* ---------------- Tally «Dati per il tuo Suprema Point» (Qo5bWk) → scheda del Point nella X-BOX ----------------
   Il Point si riconosce dal campo nascosto «codice» (id del Point), poi dall'email di lavoro, poi dall'indirizzo desiderato.
   Se il Point non c'è ancora, i dati vanno in Approvazioni: niente si perde e niente si pubblica da solo. */
async function tallyDatiPoint(d: J, F: J[], val: (x: J) => string, OK: Response) {
  const perEtichetta = (re: RegExp) => F.find((f) => re.test(String(f.label || "")));
  const testo = (re: RegExp) => { const x = perEtichetta(re); return x ? val(x).trim() : ""; };
  const files = (re: RegExp) => { const x = perEtichetta(re); return x && Array.isArray(x.value) ? x.value.map((v: J) => String((v && v.url) || "")).filter((u: string) => /^https:\/\//.test(u)) : []; };
  const nascosto = (n: string) => { const x = F.find((f) => f.type === "HIDDEN_FIELDS" && String(f.label || "").toLowerCase() === n); return x ? String(x.value ?? "").trim() : ""; };
  const consensi = (() => { const x = F.find((f) => f.type === "CHECKBOXES" && /consensi/i.test(String(f.label || ""))); return x ? val(x) : ""; })();
  const email = testo(/^email$/i).toLowerCase(), indirizzo = slug(testo(/indirizzo desiderato/i));
  let l: J | null = null;
  const cod = nascosto("codice"); if (cod) l = await leader(cod);
  if (!l && email) l = (await db("GET", "leader?select=id&email_lavoro=eq." + enc(email)))[0] || null;
  if (!l && indirizzo) l = await leader(indirizzo);
  const social: J = {}; [["instagram", /^instagram$/i], ["facebook", /^facebook$/i], ["tiktok", /^tiktok$/i], ["youtube", /^youtube$/i], ["linkedin", /^linkedin$/i]].forEach(([k, re]) => { const v = testo(re as RegExp); if (/^https?:\/\//.test(v)) social[k as string] = v; });
  // Solo i campi compilati: un campo vuoto non cancella quello che la pagina ha già.
  // Foto e video restano nei file di Tally (da_tally): la Presidenza li carica sulla pagina, così non si pubblicano link esterni.
  const grezzi: J = {
    nome_point: testo(/nome pubblico/i), frase: testo(/frase personale/i), bio: testo(/^chi sono/i), storia: testo(/la mia storia/i),
    citta: testo(/citt/i), whatsapp: testo(/^whatsapp$/i), email_pubblica: testo(/email pubblica/i), orari: testo(/^orari/i), eventi: testo(/^eventi/i),
  };
  Object.keys(grezzi).forEach((k) => { if (!grezzi[k]) delete grezzi[k]; });
  if (Object.keys(social).length) grezzi.social = social;
  grezzi.codice_accettato = /codice del leader/i.test(consensi); grezzi.consenso_pubblicazione = /autorizzo/i.test(consensi);
  const campi = pulisciScheda(grezzi);
  campi.da_tally = { risposta: String(d.responseId).slice(0, 60), nome: testo(/^nome e cognome$/i).slice(0, 120), email: email.slice(0, 160), indirizzo, accento: testo(/accento/i).slice(0, 40),
    foto: files(/^foto profilo/i)[0] || "", video: files(/^video di presentazione/i)[0] || "",
    galleria: files(/galleria/i).slice(0, 24), didascalie: testo(/didascalie/i).slice(0, 3000), vetrina: testo(/vetrina/i).slice(0, 3000) };
  const chi = escTg(campi.nome_point || campi.da_tally.nome || email || "un corsista");
  if (l) {
    const ora = new Date().toISOString(), prima = (await db("GET", "point_scheda?select=campi&point_id=eq." + enc(l.id)))[0];
    await db("POST", "point_scheda?on_conflict=point_id", [{ point_id: l.id, campi: { ...((prima && prima.campi) || {}), ...campi }, stato: "inviata", salvata_il: ora, inviata_il: ora }], "resolution=merge-duplicates,return=minimal");
    await evento(l.id, "scheda_inviata", { da: "tally" });
    await avvisaCeo("📥 <b>Dati per il Point ricevuti dal modulo Tally</b> da " + chi + " (Point " + escTg(l.id) + ").\nX-BOX → Dati ricevuti dai Point: controlla e crea o aggiorna la pagina. Niente è stato pubblicato.");
  } else {
    await db("POST", "approvazioni?on_conflict=chiave", [{ tipo: "DATI_POINT_TALLY", titolo: "Dati per un nuovo Point: " + (campi.nome_point || campi.da_tally.nome || email).slice(0, 120), dettagli: JSON.stringify(campi).slice(0, 20000), origine: "tally:Qo5bWk", riferimento: "tally-" + String(d.responseId).slice(0, 60), chiave: "tally-" + String(d.responseId).slice(0, 60), stato: "in_attesa" }], "resolution=ignore-duplicates,return=minimal");
    await avvisaCeo("📥 <b>Dati per un nuovo Point</b> da " + chi + ": nessun Point trovato con questa email o questo indirizzo.\nX-BOX → Approvazioni. Crea il Point dalla X-BOX, poi i dati si possono copiare. Niente è stato pubblicato.");
  }
  return OK;
}

/* ---------------- contatti del Point in CSV per il foglio Google del corsista (=IMPORTDATA), con chiave personale revocabile ---------------- */
async function csvContatti(id: string, k: string): Promise<Response> {
  const h = { "content-type": "text/csv; charset=utf-8", "cache-control": "no-store" };
  const l = id && k.length >= 20 ? (await db("GET", "leader?select=id,crm_chiave_hash,stato_percorso&id=eq." + enc(slug(id))))[0] : null;
  if (!l || !l.crm_chiave_hash || l.crm_chiave_hash !== await sha256("crm|" + k) || l.stato_percorso === "chiuso")
    return new Response("Collegamento non valido: rifai «Collega i contatti al foglio» nella tua X-DISK.\n", { status: 403, headers: h });
  const r = await db("GET", "point_lead?select=creato_il,tipo,nome,email,telefono,messaggio,stato,promemoria,note&point_id=eq." + enc(l.id) + "&order=creato_il.desc&limit=2000");
  const NS: J = { nuovo: "Nuovo", da_chiamare: "Da chiamare", chiamato: "Chiamato", interessato: "Interessato", non_interessato: "Non interessato", iscritto: "Iscritto" };
  const cella = (v: unknown) => { let t = String(v ?? "").replace(/\r?\n/g, " ").trim(); if (/^[=@+\-]/.test(t) && !/^\+?[0-9 ]+$/.test(t)) t = " " + t; return '"' + t.replace(/"/g, '""') + '"'; };
  const dt = (x: string) => x ? new Date(x).toLocaleString("it-IT", { timeZone: "Europe/Rome", day: "2-digit", month: "2-digit", year: "numeric", hour: "2-digit", minute: "2-digit" }) : "";
  const righe = [["Arrivato il", "Tipo", "Nome", "Email", "Telefono", "Messaggio", "Stato", "Promemoria", "Note"].map(cella).join(",")]
    .concat(r.map((x: J) => [dt(x.creato_il), TIPI[x.tipo] || x.tipo, x.nome, x.email, x.telefono, x.messaggio, NS[x.stato] || x.stato, x.promemoria || "", x.note || ""].map(cella).join(",")));
  return new Response(righe.join("\n") + "\n", { headers: h });
}
/* ---------------- META ADS: sponsorizzate create da Suprema, sempre in pausa ----------------
 * Il CEO collega Meta una volta sola dalla X-BOX incollando un token di sistema: resta nella tabella «segreti»
 * (mai in chat né nel repository). Le campagne nascono IN PAUSA. Quelle di Suprema le attiva il CEO;
 * quelle di un Point le attiva solo il Point dalla sua X-DISK, perché le paga lui sul suo account pubblicitario. */
const META_VER = "v23.0";
const CTA: J = { LEARN_MORE: "Scopri di più", SIGN_UP: "Iscriviti", CONTACT_US: "Contattaci", SHOP_NOW: "Acquista ora" };
const COL_MC = "id,point_id,nome,titolo,testo,pulsante,link,immagine,budget,giorni,eta_min,eta_max,paesi,ia,stato,fonte,conto,pagina,meta,risultati,errore,attivata_il,fine_il,controllato_il,creato_il,aggiornato_il";
async function segreto(k: string): Promise<string | null> { const r = await db("GET", "segreti?select=valore&chiave=eq." + enc(k)); return r[0] ? r[0].valore : null; }
async function metaCfg(): Promise<J> { return (await impostazione("meta_ads")) || {}; }
async function metaToken(): Promise<string> {
  const t = await segreto("meta_ads_token");
  if (!t) throw new Err("Meta non è ancora collegato: X-BOX → Campagna e sponsorizzazioni → 💶 Sponsorizzazioni Meta → «Collega Meta».");
  return t;
}
async function graph(metodo: "GET" | "POST" | "DELETE", percorso: string, params: J = {}, token?: string, ver?: string): Promise<J> {
  const tk = token || await metaToken();
  const u = new URL("https://graph.facebook.com/" + (ver || META_VER) + "/" + percorso.replace(/^\//, ""));
  const corpo = new URLSearchParams();
  for (const [k, x] of Object.entries(params)) { const s = typeof x === "object" ? JSON.stringify(x) : String(x); if (metodo === "GET") u.searchParams.set(k, s); else corpo.set(k, s); }
  const h: Record<string, string> = { Authorization: "Bearer " + tk };
  if (metodo !== "GET") h["Content-Type"] = "application/x-www-form-urlencoded";
  const r = await fetch(u, { method: metodo, headers: h, body: metodo === "GET" ? undefined : corpo });
  let j: J = {}; try { j = await r.json(); } catch (_) { /* */ }
  if (j && j.error) throw new Err("Meta dice: " + String(j.error.error_user_msg || j.error.error_user_title || j.error.message || "errore").slice(0, 300));
  if (!r.ok) throw new Err("Meta non risponde (" + r.status + "): riprova tra poco.");
  return j || {};
}
const actId = (v: unknown) => { const d = String(v || "").replace(/^act_/i, "").replace(/\D/g, ""); return d.length >= 5 && d.length <= 25 ? "act_" + d : ""; };
const numId = (v: unknown) => { const d = String(v || "").replace(/\D/g, ""); return d.length >= 5 && d.length <= 25 ? d : ""; };
const linkOk = (u: string) => /^https:\/\/(www\.)?supremafuturex\.com(\/|$)/.test(u) || /^https:\/\/tally\.so\//.test(u);
function conUtm(link: string, id: number) { const u = new URL(link); u.searchParams.set("utm_source", "meta"); u.searchParams.set("utm_medium", "ads"); u.searchParams.set("utm_campaign", "sfx" + id); return u.toString(); }
async function metaCampagna(id: unknown): Promise<J> { const c = (await db("GET", "meta_campagne?select=" + COL_MC + "&id=eq." + (Number(id) || 0)))[0]; if (!c) throw new Err("Sponsorizzata non trovata."); return c; }
async function aggCampagna(id: number, v: J) { await db("PATCH", "meta_campagne?id=eq." + id, { ...v, aggiornato_il: new Date().toISOString() }, "return=minimal"); }
async function statoMeta(ids: J, stato: "ACTIVE" | "PAUSED") { for (const k of ["campaign", "adset", "ad"]) if (ids[k]) await graph("POST", ids[k], { status: stato }); }

/** Crea su Meta campagna, gruppo di inserzioni, immagine, creatività e inserzione: tutto IN PAUSA */
async function creaSuMeta(c: J): Promise<J> {
  const cfg = await metaCfg();
  let conto = "", pagina = "", ig = "";
  if (c.point_id) {
    const l = await leader(c.point_id);
    if (!l || !l.meta_conto || !l.meta_pagina || !l.meta_ok_il) throw new Err("Il Point non ha ancora collegato il suo account pubblicitario: lo fa dalla X-DISK → Primi passi → «📣 Sponsorizzata fatta dalla Presidenza».");
    conto = l.meta_conto; pagina = l.meta_pagina;
  } else {
    conto = cfg.conto || ""; pagina = cfg.pagina || ""; ig = cfg.ig || "";
    if (!conto || !pagina) throw new Err("Scegli prima l'account pubblicitario e la pagina di Suprema nella scheda «Collegamento».");
  }
  const acc = await graph("GET", conto, { fields: "account_status,currency,name" });
  if (Number(acc.account_status) !== 1) throw new Err("L'account pubblicitario «" + (acc.name || conto) + "» non è attivo su Meta (controlla il metodo di pagamento).");
  const cent = ["JPY", "KRW", "CLP", "VND", "IDR", "HUF", "TWD", "ISK"].includes(String(acc.currency)) ? 1 : 100;
  const link = conUtm(c.link, c.id), nome = "SFX " + c.id + " · " + String(c.nome).slice(0, 60);
  const testo = String(c.testo) + (c.ia ? "\n\nContenuto realizzato con l'IA." : "");
  const ids: J = { conto, pagina };
  try {
    ids.campaign = (await graph("POST", conto + "/campaigns", { name: nome, objective: "OUTCOME_TRAFFIC", status: "PAUSED", special_ad_categories: [], is_adset_budget_sharing_enabled: false })).id;
    const inizio = new Date(Date.now() + 3600e3), fine = new Date(inizio.getTime() + Number(c.giorni) * 864e5);
    ids.adset = (await graph("POST", conto + "/adsets", { name: nome, campaign_id: ids.campaign, daily_budget: Math.round(Number(c.budget) * cent), billing_event: "IMPRESSIONS", optimization_goal: "LINK_CLICKS", bid_strategy: "LOWEST_COST_WITHOUT_CAP", destination_type: "WEBSITE",
      targeting: { geo_locations: { countries: c.paesi && c.paesi.length ? c.paesi : ["IT"] }, age_min: c.eta_min, age_max: c.eta_max, targeting_automation: { advantage_audience: 0 } },
      start_time: inizio.toISOString(), end_time: fine.toISOString(), status: "PAUSED" })).id;
    const img = await fetch(c.immagine);
    if (!img.ok) throw new Err("Non riesco a scaricare l'immagine della sponsorizzata.");
    const buf = new Uint8Array(await img.arrayBuffer());
    if (buf.length > 8 * 1024 * 1024) throw new Err("L'immagine supera 8 MB: usane una più leggera.");
    let bin = ""; for (let i = 0; i < buf.length; i += 0x8000) bin += String.fromCharCode(...buf.subarray(i, i + 0x8000));
    const up = await graph("POST", conto + "/adimages", { bytes: btoa(bin) });
    const hash = Object.values(up.images || {}).map((x: any) => x && x.hash).filter(Boolean)[0];
    if (!hash) throw new Err("Meta non ha accettato l'immagine.");
    const spec: J = { page_id: pagina, link_data: { message: testo, link, name: c.titolo || undefined, image_hash: hash, call_to_action: { type: CTA[c.pulsante] ? c.pulsante : "LEARN_MORE", value: { link } } } };
    if (ig) spec.instagram_user_id = ig;
    ids.creative = (await graph("POST", conto + "/adcreatives", { name: nome, object_story_spec: spec })).id;
    ids.ad = (await graph("POST", conto + "/ads", { name: nome, adset_id: ids.adset, creative: { creative_id: ids.creative }, status: "PAUSED" })).id;
  } catch (e) {
    if (ids.campaign) { try { await graph("DELETE", ids.campaign); } catch (_) { /* */ } }
    throw e;
  }
  return ids;
}
/** Avvia: rimette date e budget, poi accende campagna, gruppo e inserzione */
async function avviaSuMeta(c: J, budget?: number, giorni?: number) {
  const ids = c.meta || {}; if (!ids.adset) throw new Err("Questa sponsorizzata non è ancora su Meta.");
  const b = budget || Number(c.budget), g = giorni || Number(c.giorni);
  const acc = await graph("GET", ids.conto, { fields: "currency" });
  const cent = ["JPY", "KRW", "CLP", "VND", "IDR", "HUF", "TWD", "ISK"].includes(String(acc.currency)) ? 1 : 100;
  const inizio = new Date(Date.now() + 5 * 60e3), fine = new Date(inizio.getTime() + g * 864e5);
  await graph("POST", ids.adset, { daily_budget: Math.round(b * cent), start_time: inizio.toISOString(), end_time: fine.toISOString() });
  await statoMeta(ids, "ACTIVE");
  await aggCampagna(c.id, { stato: "attiva", budget: b, giorni: g, attivata_il: new Date().toISOString(), fine_il: fine.toISOString(), errore: null });
  return fine.toISOString();
}
/** Legge da Meta lo stato dell'inserzione e i numeri (spesa, persone raggiunte, clic) */
async function aggiornaDaMeta(c: J): Promise<J> {
  const ids = c.meta || {}; if (!ids.campaign || ["bozza", "eliminata", "errore"].includes(c.stato)) return c;
  const v: J = { controllato_il: new Date().toISOString() };
  try {
    const ad = ids.ad ? await graph("GET", ids.ad, { fields: "effective_status,ad_review_feedback" }) : {};
    const ins = ((await graph("GET", ids.campaign + "/insights", { fields: "spend,impressions,reach,inline_link_clicks,ctr,cpc", date_preset: "maximum" })).data || [])[0] || {};
    v.risultati = { spesa: Number(ins.spend || 0), visualizzazioni: Number(ins.impressions || 0), persone: Number(ins.reach || 0), clic: Number(ins.inline_link_clicks || 0), ctr: Number(ins.ctr || 0), cpc: Number(ins.cpc || 0), stato_meta: ad.effective_status || null };
    if (ad.effective_status === "DISAPPROVED") { v.stato = "rifiutata"; const f = ad.ad_review_feedback || {}; v.errore = String(Object.values(f.global || f || {})[0] || "Meta ha rifiutato l'inserzione.").slice(0, 400); }
    else if (c.stato === "attiva" && c.fine_il && new Date(c.fine_il).getTime() < Date.now()) v.stato = "finita";
  } catch (e) { v.errore = e instanceof Err ? e.message : "Lettura da Meta non riuscita."; }
  await aggCampagna(c.id, v);
  return { ...c, ...v };
}
const perPointMc = (c: J) => ({ id: c.id, nome: c.nome, titolo: c.titolo, testo: c.testo, pulsante: CTA[c.pulsante] || c.pulsante, link: c.link, immagine: c.immagine, budget: Number(c.budget), giorni: c.giorni, eta: c.eta_min + "–" + c.eta_max, ia: c.ia, stato: c.stato, risultati: c.risultati, errore: c.stato === "rifiutata" ? c.errore : null, attivata_il: c.attivata_il, fine_il: c.fine_il });
async function metaDelPoint(l: J): Promise<J> {
  let C: J[] = []; try { C = await db("GET", "meta_campagne?select=" + COL_MC + "&point_id=eq." + enc(l.id) + "&stato=in.(in_pausa,attiva,finita,rifiutata)&order=creato_il.desc&limit=20"); } catch (_) { /* */ }
  const cfg = await metaCfg();
  return { conto: l.meta_conto || null, pagina: l.meta_pagina || null, ok_il: l.meta_ok_il || null, partner: cfg.business_id || null, partner_nome: cfg.business_nome || "Suprema Future X", campagne: C.map(perPointMc) };
}

/** Azioni della X-DISK (il Point) */
async function routeMetaXd(b: J, s: J): Promise<J> {
  if (s.ceo || s.libero) return { status: "error", message: "In anteprima qui non si collega e non si avvia nulla." };
  const l = (await leader(s.id))!;
  if (b.action === "xdisk_meta") {
    const C: J[] = await db("GET", "meta_campagne?select=" + COL_MC + "&point_id=eq." + enc(s.id) + "&stato=in.(attiva,finita)&order=creato_il.desc&limit=5");
    for (const c of C) if (!c.controllato_il || Date.now() - new Date(c.controllato_il).getTime() > 15 * 60e3) await aggiornaDaMeta(c);
    return { status: "success", meta: await metaDelPoint((await leader(s.id))!) };
  }
  if (b.action === "xdisk_meta_conto") {
    const conto = actId(b.conto), pagina = numId(b.pagina);
    if (!conto) return { status: "error", message: "Scrivi il numero del tuo account pubblicitario (lo trovi in Gestione inserzioni, in alto a sinistra)." };
    if (!pagina) return { status: "error", message: "Scrivi il numero (ID) della tua pagina Facebook." };
    if (b.consenso !== true) return { status: "error", message: "Spunta la casella per confermare che hai dato l'accesso a Suprema Future X." };
    await db("PATCH", "leader?id=eq." + enc(s.id), { meta_conto: conto, meta_pagina: pagina, meta_ok_il: new Date().toISOString() }, "return=minimal");
    await evento(s.id, "meta_collegato", { conto, pagina });
    await avvisaCeo("🔗 <b>" + escTg(l.nome_point || l.nome) + "</b> ha collegato il suo account pubblicitario Meta (" + escTg(conto) + "). Ora puoi preparargli la sponsorizzata dalla X-BOX.");
    return { status: "success", meta: await metaDelPoint((await leader(s.id))!) };
  }
  const c = await metaCampagna(b.id);
  if (c.point_id !== s.id) return { status: "error", message: "Sponsorizzata non trovata." };
  if (b.action === "xdisk_meta_avvia") {
    if (c.stato !== "in_pausa") return { status: "error", message: "Questa sponsorizzata non è pronta da avviare." };
    if (b.conferma !== true) return { status: "error", message: "Conferma che la paghi tu sul tuo account Meta." };
    const budget = Math.max(1, Math.min(50, Number(b.budget) || Number(c.budget))), giorni = Math.max(1, Math.min(30, Math.round(Number(b.giorni) || c.giorni)));
    const fine = await avviaSuMeta(c, budget, giorni);
    const f: J = { ...(l.passi_fatti || {}), sponsor: new Date().toISOString() };
    await db("PATCH", "leader?id=eq." + enc(s.id), { passi_fatti: f }, "return=minimal");
    await evento(s.id, "sponsor_avviata", { meta: c.id, budget, giorni });
    await avvisaCeo("🚀 <b>" + escTg(l.nome_point || l.nome) + "</b> ha avviato su Meta la sponsorizzata «" + escTg(c.nome) + "» · " + budget + " €/giorno per " + giorni + " giorni (la paga il Point).");
    return { status: "success", fine, fatti: f, meta: await metaDelPoint((await leader(s.id))!) };
  }
  if (b.action === "xdisk_meta_ferma") {
    if (c.stato !== "attiva") return { status: "error", message: "La sponsorizzata non è attiva." };
    await statoMeta(c.meta || {}, "PAUSED"); await aggCampagna(c.id, { stato: "in_pausa" });
    await evento(s.id, "sponsor_fermata", { meta: c.id });
    await avvisaCeo("⏸ <b>" + escTg(l.nome_point || l.nome) + "</b> ha messo in pausa la sponsorizzata «" + escTg(c.nome) + "».");
    return { status: "success", meta: await metaDelPoint((await leader(s.id))!) };
  }
  return { status: "error", message: "Azione non riconosciuta" };
}

/** Azioni della X-BOX (il CEO). La sessione è già stata verificata. */
async function routeMetaCeo(b: J): Promise<J> {
  const elenco = async () => {
    const [C, P] = await Promise.all([db("GET", "meta_campagne?select=" + COL_MC + "&stato=neq.eliminata&order=creato_il.desc&limit=200"), db("GET", "leader?select=id,nome,nome_point,ruolo,meta_conto,meta_pagina,meta_ok_il&order=alison_num.asc")]);
    const nomi: J = {}; P.forEach((x: J) => nomi[x.id] = x.nome_point || x.nome);
    return { campagne: C.map((c: J) => ({ ...c, point_nome: c.point_id ? nomi[c.point_id] || c.point_id : null })), point: P.map((x: J) => ({ id: x.id, nome: x.nome_point || x.nome, ruolo: x.ruolo, collegato: !!(x.meta_conto && x.meta_ok_il), conto: x.meta_conto })) };
  };
  switch (b.action) {
    case "meta_stato": {
      const cfg = await metaCfg(), t = await segreto("meta_ads_token");
      return { status: "success", collegato: !!t, cfg, pulsanti: CTA, ...(await elenco()) };
    }
    case "meta_collega": {
      const t = String(b.token || "").trim();
      if (!/^[A-Za-z0-9_\-|.]{40,800}$/.test(t)) return { status: "error", message: "Il token non sembra giusto: copialo di nuovo da Meta, tutto intero." };
      const me = await graph("GET", "me", { fields: "id,name" }, t);
      let permessi: string[] = []; try { permessi = ((await graph("GET", "me/permissions", {}, t)).data || []).filter((p: J) => p.status === "granted").map((p: J) => p.permission); } catch (_) { /* */ }
      if (permessi.length && !permessi.includes("ads_management")) return { status: "error", message: "Il token non ha il permesso «ads_management»: rigeneralo spuntando ads_management, pages_show_list, pages_read_engagement e business_management." };
      const conti = ((await graph("GET", "me/adaccounts", { fields: "id,name,account_status,currency,business{id,name}", limit: 100 }, t)).data || []).map((a: J) => ({ id: a.id, nome: a.name, attivo: Number(a.account_status) === 1, valuta: a.currency, business: a.business ? a.business.id : "", business_nome: a.business ? a.business.name : "" }));
      const pagine = ((await graph("GET", "me/accounts", { fields: "id,name,instagram_business_account{id,username}", limit: 100 }, t)).data || []).map((p: J) => ({ id: p.id, nome: p.name, ig: p.instagram_business_account ? p.instagram_business_account.id : "", ig_nome: p.instagram_business_account ? p.instagram_business_account.username : "" }));
      await db("POST", "segreti?on_conflict=chiave", [{ chiave: "meta_ads_token", valore: t }], "resolution=merge-duplicates,return=minimal");
      const old = await metaCfg();
      const cfg: J = { ...old, utente: me.name || me.id, collegato_il: new Date().toISOString(), permessi, conti, pagine };
      if (!conti.some((a: J) => a.id === cfg.conto)) cfg.conto = conti.length === 1 ? conti[0].id : "";
      const cs = conti.find((a: J) => a.id === cfg.conto) || conti.find((a: J) => a.business) || {}; cfg.business_id = cs.business || ""; cfg.business_nome = cs.business_nome || "";
      if (!pagine.some((p: J) => p.id === cfg.pagina)) { cfg.pagina = pagine.length === 1 ? pagine[0].id : ""; cfg.ig = pagine.length === 1 ? pagine[0].ig : ""; }
      await db("POST", "impostazioni?on_conflict=chiave", [{ chiave: "meta_ads", valore: cfg }], "resolution=merge-duplicates,return=minimal");
      await avvisaCeo("🔗 Meta collegato alla X-BOX (" + escTg(cfg.utente) + "): " + conti.length + " account pubblicitari, " + pagine.length + " pagine.");
      return { status: "success", collegato: true, cfg, pulsanti: CTA, ...(await elenco()) };
    }
    case "meta_scegli": {
      const cfg = await metaCfg(), a = (cfg.conti || []).find((x: J) => x.id === b.conto), p = (cfg.pagine || []).find((x: J) => x.id === b.pagina);
      if (!a || !p) return { status: "error", message: "Scegli un account pubblicitario e una pagina dall'elenco." };
      cfg.conto = a.id; cfg.pagina = p.id; cfg.ig = p.ig || ""; if (a.business) { cfg.business_id = a.business; cfg.business_nome = a.business_nome || ""; }
      await db("POST", "impostazioni?on_conflict=chiave", [{ chiave: "meta_ads", valore: cfg }], "resolution=merge-duplicates,return=minimal");
      return { status: "success", collegato: true, cfg, pulsanti: CTA, ...(await elenco()) };
    }
    case "meta_scollega": {
      await db("DELETE", "segreti?chiave=eq.meta_ads_token", undefined, "return=minimal");
      return { status: "success", collegato: false, cfg: await metaCfg(), pulsanti: CTA, ...(await elenco()) };
    }
    case "meta_salva": {
      const k = b.campagna || {};
      const id = Number(k.id) || 0, vecchia = id ? await metaCampagna(id) : null;
      if (vecchia && !["bozza", "errore"].includes(vecchia.stato)) return { status: "error", message: "È già su Meta: per cambiarla eliminala e preparane una nuova." };
      const testo = String(k.testo || "").trim().slice(0, 2000), titolo = String(k.titolo || "").trim().slice(0, 80);
      if (!testo) return { status: "error", message: "Scrivi il testo dell'annuncio." };
      const vietata = (testo + " " + titolo).match(PAROLE_VIETATE);
      if (vietata) return { status: "error", message: "Nel testo c'è «" + vietata[0] + "»: niente promesse di guadagno o reclutamento (Meta e le regole Suprema non lo permettono)." };
      const pid = k.point_id ? slug(k.point_id) : null;
      if (pid && !(await leader(pid))) return { status: "error", message: "Point non trovato." };
      const link = String(k.link || "").trim() || (pid ? "https://supremafuturex.com/point/" + pid : "https://supremafuturex.com/campagna/");
      if (!linkOk(link)) return { status: "error", message: "Il link deve portare a supremafuturex.com (o a un modulo Tally)." };
      const immagine = String(k.immagine || "").trim();
      if (!/^https:\/\/\S+$/.test(immagine) || /\.(mp4|mov)(\?|$)/i.test(immagine)) return { status: "error", message: "Serve un'immagine (JPG o PNG): per ora i video si caricano direttamente su Meta." };
      const eMin = Math.max(18, Math.min(65, Math.round(Number(k.eta_min) || 25))), eMax = Math.max(eMin, Math.min(65, Math.round(Number(k.eta_max) || 55)));
      const v: J = { point_id: pid, nome: String(k.nome || "").trim().slice(0, 80) || titolo || "Sponsorizzata", titolo: titolo || null, testo, pulsante: CTA[k.pulsante] ? k.pulsante : "LEARN_MORE", link, immagine,
        budget: Math.max(1, Math.min(100, Number(k.budget) || 5)), giorni: Math.max(1, Math.min(60, Math.round(Number(k.giorni) || 7))), eta_min: eMin, eta_max: eMax, ia: k.ia !== false, stato: "bozza", errore: null };
      if (vecchia) await aggCampagna(id, v);
      else await db("POST", "meta_campagne", [{ ...v, fonte: ["ceo", "ginevra", "claude", "alison"].includes(k.fonte) ? k.fonte : "ceo" }], "return=minimal");
      return { status: "success", ...(await elenco()) };
    }
    case "meta_crea": {
      const c = await metaCampagna(b.id);
      if (!["bozza", "errore"].includes(c.stato)) return { status: "error", message: "È già su Meta." };
      try {
        const ids = await creaSuMeta(c);
        await aggCampagna(c.id, { stato: "in_pausa", meta: ids, conto: ids.conto, pagina: ids.pagina, errore: null });
      } catch (e) { const m = e instanceof Err ? e.message : "Errore del sistema."; await aggCampagna(c.id, { stato: "errore", errore: m }); return { status: "error", message: m }; }
      if (c.point_id) {
        await db("POST", "point_messaggi", [{ point_id: c.point_id, da: "ceo", testo: "📣 La Presidenza ha preparato su Meta la tua sponsorizzata «" + (c.titolo || c.nome) + "». È in pausa: la trovi nei Primi passi → «📣 Sponsorizzata fatta dalla Presidenza». Se vuoi, scegli budget e giorni e premi «Avvia»: la paghi tu sul tuo account Meta." }], "return=minimal");
        await evento(c.point_id, "meta_pronta", { meta: c.id });
      }
      return { status: "success", ...(await elenco()) };
    }
    case "meta_attiva": {
      const c = await metaCampagna(b.id);
      if (c.point_id) return { status: "error", message: "Questa è del Point: la avvia lui dalla sua X-DISK, perché la paga lui." };
      if (c.stato !== "in_pausa") return { status: "error", message: "Si può attivare solo una sponsorizzata in pausa." };
      await avviaSuMeta(c, Number(b.budget) || undefined, Number(b.giorni) || undefined);
      await avvisaCeo("🚀 Sponsorizzata Suprema «" + escTg(c.nome) + "» attivata su Meta.");
      return { status: "success", ...(await elenco()) };
    }
    case "meta_pausa": {
      const c = await metaCampagna(b.id);
      if (c.stato !== "attiva") return { status: "error", message: "Non è attiva." };
      await statoMeta(c.meta || {}, "PAUSED"); await aggCampagna(c.id, { stato: "in_pausa" });
      if (c.point_id) await db("POST", "point_messaggi", [{ point_id: c.point_id, da: "ceo", testo: "⏸ La Presidenza ha messo in pausa la sponsorizzata «" + (c.titolo || c.nome) + "». Puoi riavviarla dai Primi passi." }], "return=minimal");
      return { status: "success", ...(await elenco()) };
    }
    case "meta_elimina": {
      const c = await metaCampagna(b.id);
      if (c.stato === "attiva") return { status: "error", message: "Prima mettila in pausa." };
      if (c.meta && c.meta.campaign) { try { await graph("DELETE", c.meta.campaign); } catch (_) { /* già tolta su Meta */ } }
      if (c.stato === "bozza" || c.stato === "errore") await db("DELETE", "meta_campagne?id=eq." + c.id, undefined, "return=minimal");
      else await aggCampagna(c.id, { stato: "eliminata" });
      return { status: "success", ...(await elenco()) };
    }
    case "meta_cruscotto": {
      const N = 7, giorno = (t: string | number | Date) => new Date(t).toLocaleDateString("sv-SE", { timeZone: "Europe/Rome" });
      const giorni: string[] = []; for (let i = N - 1; i >= 0; i--) giorni.push(giorno(Date.now() - i * 86400000));
      const da = new Date(Date.now() - (N + 1) * 86400000).toISOString();
      const [L, PL, CR, PG, D] = await Promise.all([
        db("GET", "leads?select=creato_il&creato_il=gte." + da + "&limit=5000"),
        db("GET", "point_lead?select=creato_il&creato_il=gte." + da + "&limit=5000").catch(() => []),
        db("GET", "corsisti?select=creato_il&creato_il=gte." + da + "&limit=5000"),
        db("GET", "pagamenti_sumup?select=data,creato_il,importo,stato&creato_il=gte." + da + "&limit=5000"),
        db("GET", "impostazioni?select=valore&chiave=eq.sponsor_diario"),
      ]);
      const conta = (R: J[], k = "creato_il") => giorni.map((g) => R.filter((r: J) => r[k] && giorno(r[k]) === g).length);
      const okPag = (r: J) => !/fail|cancel|annull|rifiut|pending|attesa/i.test(String(r.stato || ""));
      const diario: J = (D[0] && D[0].valore) || {};
      return { status: "success", giorni, richieste: conta([...L, ...PL]), corsisti: conta(CR),
        incassi: giorni.map((g) => PG.filter((r: J) => okPag(r) && giorno(r.data || r.creato_il) === g).reduce((a: number, r: J) => a + (Number(r.importo) || 0), 0)),
        spesa: giorni.map((g) => diario[g] && diario[g].spesa != null ? Number(diario[g].spesa) : null),
        cpm: giorni.map((g) => diario[g] && diario[g].cpm != null ? Number(diario[g].cpm) : null),
        oggi: giorno(Date.now()) };
    }
    case "meta_spesa": {
      const g = String(b.giorno || "");
      if (!/^\d{4}-\d{2}-\d{2}$/.test(g)) return { status: "error", message: "Giorno non valido." };
      const num = (v: unknown) => { const n = Number(String(v ?? "").replace(",", ".")); return String(v ?? "").trim() === "" ? null : (isFinite(n) && n >= 0 && n < 100000 ? Math.round(n * 100) / 100 : NaN); };
      const spesa = num(b.spesa), cpm = num(b.cpm);
      if (Number.isNaN(spesa) || Number.isNaN(cpm)) return { status: "error", message: "Scrivi solo numeri, per esempio 3 oppure 2,80." };
      const D = await db("GET", "impostazioni?select=valore&chiave=eq.sponsor_diario");
      const diario: J = (D[0] && D[0].valore) || {};
      if (spesa === null && cpm === null) delete diario[g]; else diario[g] = { spesa, cpm };
      const tieni = Object.keys(diario).sort().slice(-120), nuovo: J = {}; tieni.forEach((k) => nuovo[k] = diario[k]);
      await db("POST", "impostazioni?on_conflict=chiave", [{ chiave: "sponsor_diario", valore: nuovo }], "resolution=merge-duplicates,return=minimal");
      return { status: "success" };
    }
    case "meta_aggiorna": {
      const C: J[] = await db("GET", "meta_campagne?select=" + COL_MC + "&stato=in.(in_pausa,attiva,rifiutata)" + (b.id ? "&id=eq." + (Number(b.id) || 0) : "") + "&limit=40");
      for (const c of C) await aggiornaDaMeta(c);
      return { status: "success", ...(await elenco()) };
    }
  }
  return { status: "error", message: "Azione non riconosciuta" };
}

/* ---------------- ingresso ---------------- */
const PUBBLICHE = ["xdisk_stato", "point_mappa", "xdisk_entra", "xdisk_recupero_chiedi", "xdisk_recupero_conferma", "point_alison", "point_info", "xdisk_dati", "xdisk_lead", "xdisk_password", "xdisk_proposta", "xdisk_chiave", "xdisk_alison", "xdisk_esci", "xdisk_apri", "xdisk_fatto", "xdisk_msg", "xdisk_lead_nuovo", "xdisk_lead_attivita", "xdisk_scheda", "xdisk_foto", "xdisk_risposta", "xdisk_agenda", "xdisk_passo", "xdisk_email_lavoro", "xdisk_gruppi", "xdisk_gruppo", "xdisk_gruppo_scrivi", "xdisk_gruppo_mod", "xdisk_crm_collega", "xdisk_sponsor", "xdisk_push"];
const META_XD = ["xdisk_meta", "xdisk_meta_conto", "xdisk_meta_avvia", "xdisk_meta_ferma"];
const META_CEO = ["meta_stato", "meta_collega", "meta_scegli", "meta_scollega", "meta_salva", "meta_crea", "meta_attiva", "meta_pausa", "meta_elimina", "meta_aggiorna", "meta_cruscotto", "meta_spesa"];
const CEO = ["point_panoramica", "point_dettaglio", "point_istruzioni", "point_reset_password", "point_lead_ceo", "point_modifica_esito", "acad_dati", "acad_point", "acad_classe", "acad_elemento", "acad_pacchetti", "acad_msg", "acad_thread", "acad_doc_carica", "point_crea", "point_scheda_applica", "point_scheda_rimanda", "acad_kit_invia", "point_rubrica", "point_rubrica_salva", "point_classroom", "point_sponsor", "point_cerca", "point_assegna", "gruppi_lista", "gruppo_salva", "gruppo_membri", "gruppo_chat", "gruppo_scrivi", "gruppo_msg"];
Deno.serve(async (req) => {
  const o = req.headers.get("origin") || "";
  const cors: Record<string, string> = { "Access-Control-Allow-Origin": ORIGINI.includes(o) ? o : ORIGINI[0], "Access-Control-Allow-Methods": "POST, OPTIONS", "Access-Control-Allow-Headers": "content-type", "Vary": "Origin" };
  if (req.method === "OPTIONS") return new Response(null, { headers: cors });
  const url = new URL(req.url);
  const raw = await req.text();
  if (url.searchParams.get("da") === "tally") { try { return await tally(req, raw); } catch (e) { return new Response(String(e), { status: 500 }); } }
  if (url.searchParams.get("csv") === "contatti") { try { return await csvContatti(url.searchParams.get("id") || "", url.searchParams.get("k") || ""); } catch (_) { return new Response("Errore temporaneo\n", { status: 500 }); } }
  if (req.method !== "POST") return new Response(JSON.stringify({ status: "ONLINE", motore: "sfx-point" }), { headers: { ...cors, "content-type": "application/json" } });
  let b: J = {}; try { b = JSON.parse(raw); } catch (_) { /* */ }
  let out: J;
  try {
    if (META_XD.includes(b.action)) out = await routeMetaXd(b, await sessioneXd(b.token));
    else if (META_CEO.includes(b.action)) { await ceo(b.sessionToken); out = await routeMetaCeo(b); }
    else if (PUBBLICHE.includes(b.action)) out = await routeXdisk(b);
    else if (CEO.includes(b.action)) out = await routeCeo(b);
    else out = { status: "error", message: "Azione non riconosciuta" };
  } catch (e) {
    out = { status: "error", message: e instanceof Err ? e.message : "Errore del sistema: riprova tra poco." };
    if (!(e instanceof Err)) console.error(e);
  }
  return new Response(JSON.stringify(out), { headers: { ...cors, "content-type": "application/json" } });
});
