// Conta un download della guida. Chiamata dalla landing con una POST a /api/download.
import { getStore } from "@netlify/blobs";

export default async (req) => {
  if (req.method !== "POST") {
    return new Response("Usa POST", { status: 405 });
  }
  const store = getStore({ name: "download-guida", consistency: "strong" });
  const giorno = new Date().toISOString().slice(0, 10);

  const totale = Number((await store.get("totale")) ?? 0) + 1;
  await store.set("totale", String(totale));

  const chiave = "giorno/" + giorno;
  const oggi = Number((await store.get(chiave)) ?? 0) + 1;
  await store.set(chiave, String(oggi));

  return new Response(null, { status: 204, headers: { "cache-control": "no-store" } });
};

export const config = { path: "/api/download" };
