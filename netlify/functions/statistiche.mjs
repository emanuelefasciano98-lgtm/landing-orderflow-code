// Pagina riservata con il numero di download. Apri /statistiche?chiave=LA_TUA_CHIAVE
// La chiave si imposta su Netlify come variabile d'ambiente STATS_KEY.
import { getStore } from "@netlify/blobs";

const pagina = (corpo) => `<!doctype html><html lang="it"><head><meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1">
<meta name="robots" content="noindex">
<title>Download · The OrderFlow Code</title>
<style>
:root{--ink:#0a0a0a;--lime:#C6F432;--muted:#5f6368;--line:#e6e6e3;--soft:#f5f5f3}
body{margin:0;background:#fff;color:var(--ink);font-family:Inter,-apple-system,"Segoe UI",Roboto,sans-serif}
.w{max-width:760px;margin:0 auto;padding:40px max(20px,env(safe-area-inset-left,0px))}
h1{font-size:28px;letter-spacing:-.02em;margin:0 0 6px}
.sub{color:var(--muted);margin:0 0 28px}
.tiles{display:grid;grid-template-columns:repeat(3,1fr);gap:12px;margin-bottom:32px}
.t{background:var(--soft);border-radius:14px;padding:18px}
.t b{display:block;font-size:34px;letter-spacing:-.02em;font-variant-numeric:tabular-nums}
.t span{color:var(--muted);font-size:14px}
.t.hl{background:var(--ink);color:#fff}.t.hl span{color:#cfcfcf}
table{width:100%;border-collapse:collapse;font-variant-numeric:tabular-nums}
th,td{text-align:left;padding:9px 0;border-bottom:1px solid var(--line);font-size:15px}
th{color:var(--muted);font-weight:500;font-size:13px}
td.n{text-align:right;width:60px}
td.bar{width:55%}
.bar i{display:block;height:10px;border-radius:5px;background:var(--lime);border:1px solid #9cbf20;min-width:2px}
@media(max-width:560px){.tiles{grid-template-columns:1fr}}
</style></head><body><div class="w">${corpo}</div></body></html>`;

export default async (req) => {
  const url = new URL(req.url);
  const atteso = (globalThis.Netlify?.env?.get("STATS_KEY")) || process.env.STATS_KEY;
  if (!atteso || url.searchParams.get("chiave") !== atteso) {
    return new Response(pagina("<h1>Accesso negato</h1><p class='sub'>Chiave mancante o errata.</p>"), {
      status: 401, headers: { "content-type": "text/html; charset=utf-8", "cache-control": "no-store" },
    });
  }

  const store = getStore({ name: "download-guida", consistency: "strong" });
  const totale = Number((await store.get("totale")) ?? 0);
  const { blobs } = await store.list({ prefix: "giorno/" });
  const giorni = [];
  for (const b of blobs) {
    giorni.push({ g: b.key.slice(7), n: Number((await store.get(b.key)) ?? 0) });
  }
  giorni.sort((a, b) => (a.g < b.g ? 1 : -1));

  const oggiIso = new Date().toISOString().slice(0, 10);
  const oggi = giorni.find((d) => d.g === oggiIso)?.n ?? 0;
  const sette = giorni.filter((d) => (Date.now() - Date.parse(d.g)) / 864e5 < 7).reduce((s, d) => s + d.n, 0);
  const max = Math.max(1, ...giorni.map((d) => d.n));
  const fmt = (iso) => new Date(iso + "T12:00:00Z").toLocaleDateString("it-IT", { weekday: "short", day: "numeric", month: "short", year: "numeric" });

  const righe = giorni.length
    ? giorni.map((d) => `<tr><td>${fmt(d.g)}</td><td class="bar"><i style="width:${(d.n / max) * 100}%"></i></td><td class="n">${d.n}</td></tr>`).join("")
    : `<tr><td colspan="3">Ancora nessun download.</td></tr>`;

  const corpo = `<h1>Download della guida</h1>
<p class="sub">The OrderFlow Code · aggiornato al ${new Date().toLocaleString("it-IT", { timeZone: "Europe/Rome" })}</p>
<div class="tiles">
<div class="t hl"><b>${totale}</b><span>Download totali</span></div>
<div class="t"><b>${sette}</b><span>Ultimi 7 giorni</span></div>
<div class="t"><b>${oggi}</b><span>Oggi (UTC)</span></div>
</div>
<table><thead><tr><th>Giorno</th><th></th><th style="text-align:right">Download</th></tr></thead><tbody>${righe}</tbody></table>`;

  return new Response(pagina(corpo), {
    headers: { "content-type": "text/html; charset=utf-8", "cache-control": "no-store" },
  });
};

export const config = { path: "/statistiche" };
