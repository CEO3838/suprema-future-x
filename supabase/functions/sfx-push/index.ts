// Suprema Future X · notifiche push della X-DISK.
// La chiama solo il database (trigger su point_messaggi e gruppi_msg quando scrive la Presidenza), con un segreto che sta solo nel database.
// Le chiavi VAPID si creano da sole la prima volta e restano nel database (tabella segreti): non passano mai da chat o repository.
import webpush from "npm:web-push@3.6.7";

const SB = Deno.env.get("SUPABASE_URL")!, KEY = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!;
type J = Record<string, any>;
async function db(method: string, path: string, body?: unknown, prefer?: string): Promise<any> {
  const r = await fetch(SB + "/rest/v1/" + path, { method, headers: { apikey: KEY, Authorization: "Bearer " + KEY, "content-type": "application/json", ...(prefer ? { Prefer: prefer } : {}) }, body: body ? JSON.stringify(body) : undefined });
  const t = await r.text(); if (r.status >= 300) throw new Error(t); return t ? JSON.parse(t) : null;
}
const enc = encodeURIComponent;
const b64u = (b: Uint8Array) => btoa(String.fromCharCode(...b)).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, "");
const deb64u = (s: string) => Uint8Array.from(atob(s.replace(/-/g, "+").replace(/_/g, "/") + "===".slice((s.length + 3) % 4)), (c) => c.charCodeAt(0));

async function segreto(k: string): Promise<string | null> { const r = await db("GET", "segreti?select=valore&chiave=eq." + enc(k)); return r[0] ? r[0].valore : null; }
async function chiavi(): Promise<J> {
  const v = await segreto("push_vapid"); if (v) return JSON.parse(v);
  const kp = await crypto.subtle.generateKey({ name: "ECDSA", namedCurve: "P-256" }, true, ["sign", "verify"]);
  const jwk = await crypto.subtle.exportKey("jwk", kp.privateKey);
  const pub = b64u(new Uint8Array([4, ...deb64u(jwk.x!), ...deb64u(jwk.y!)]));
  const k = { pubblica: pub, privata: jwk.d };
  await db("POST", "segreti?on_conflict=chiave", [{ chiave: "push_vapid", valore: JSON.stringify(k) }], "resolution=ignore-duplicates,return=minimal");
  const ok = JSON.parse((await segreto("push_vapid"))!); // se due richieste insieme: vale la prima salvata
  await db("POST", "impostazioni?on_conflict=chiave", [{ chiave: "push_vapid_pubblica", valore: ok.pubblica }], "resolution=merge-duplicates,return=minimal");
  return ok;
}
async function nonLetti(pid: string): Promise<number> {
  const m = await db("GET", "point_messaggi?select=id&point_id=eq." + enc(pid) + "&da=eq.ceo&letto_il=is.null&limit=99");
  const mem = await db("GET", "gruppi_membri?select=gruppo_id,letto_il&point_id=eq." + enc(pid));
  let g = 0;
  for (const x of mem) { const r = await db("GET", "gruppi_msg?select=id&gruppo_id=eq." + x.gruppo_id + "&nascosto=is.false&da=neq." + enc(pid) + (x.letto_il ? "&creato_il=gt." + enc(x.letto_il) : "") + "&limit=99"); g += r.length; }
  return Math.min(99, m.length + g);
}

Deno.serve(async (req) => {
  const ris = (o: J, s = 200) => new Response(JSON.stringify(o), { status: s, headers: { "content-type": "application/json" } });
  if (req.method !== "POST") return ris({ status: "error" }, 405);
  const seg = await segreto("push_segreto");
  if (!seg || req.headers.get("x-sfx-push") !== seg) return ris({ status: "error", message: "non autorizzato" }, 403);
  const b: J = await req.json().catch(() => ({}));
  const k = await chiavi();
  if (b.tipo === "init") return ris({ status: "success" });
  webpush.setVapidDetails("mailto:segreteria@supremafuturex.com", k.pubblica, k.privata);
  let destinatari: string[] = [], titolo = "📨 Messaggio dalla Presidenza", tab = "messaggi";
  if (b.tipo === "msg" && b.point_id) destinatari = [String(b.point_id)];
  else if (b.tipo === "gruppo" && b.gruppo_id) {
    const g = (await db("GET", "gruppi?select=nome,icona&id=eq." + Number(b.gruppo_id)))[0]; if (!g) return ris({ status: "success", inviati: 0 });
    titolo = (g.icona || "💬") + " " + g.nome; tab = "gruppi";
    destinatari = (await db("GET", "gruppi_membri?select=point_id&gruppo_id=eq." + Number(b.gruppo_id))).map((x: J) => x.point_id);
  } else return ris({ status: "error", message: "tipo" }, 400);
  if (!destinatari.length) return ris({ status: "success", inviati: 0 });
  const subs = await db("GET", "push_iscrizioni?select=id,point_id,endpoint,p256dh,auth&point_id=in." + enc("(" + destinatari.map((d) => '"' + d.replace(/"/g, "") + '"').join(",") + ")"));
  let inviati = 0; const badge: J = {};
  for (const s of subs) {
    if (badge[s.point_id] === undefined) badge[s.point_id] = await nonLetti(s.point_id);
    const payload = JSON.stringify({ titolo, testo: String(b.testo || "").slice(0, 180), badge: badge[s.point_id], url: "/xdisk/?n=" + enc(s.point_id) + "&t=" + tab });
    try { await webpush.sendNotification({ endpoint: s.endpoint, keys: { p256dh: s.p256dh, auth: s.auth } }, payload, { TTL: 86400, urgency: "high" }); inviati++;
      await db("PATCH", "push_iscrizioni?id=eq." + s.id, { ultimo_invio_il: new Date().toISOString() }, "return=minimal");
    } catch (e: any) { if (e && (e.statusCode === 404 || e.statusCode === 410)) await db("DELETE", "push_iscrizioni?id=eq." + s.id, undefined, "return=minimal"); }
  }
  return ris({ status: "success", inviati });
});
