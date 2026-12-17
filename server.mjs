import { createServer } from "node:http";
import { readFile } from "node:fs/promises";
import { quote, ladder, getAsset } from "./lib.mjs";
const PORT = process.env.PORT || 8787;
const cache = new Map();
async function cached(key, fn, ttl = 15000) {
  const hit = cache.get(key);
  if (hit && Date.now() - hit.at < ttl) return hit.value;
  const value = await fn(); cache.set(key, { at: Date.now(), value }); return value;
}
const json = (res, code, obj) => { res.writeHead(code, { "content-type": "application/json; charset=utf-8" }); res.end(JSON.stringify(obj, null, 2)); };

createServer(async (req, res) => {
  const url = new URL(req.url, `http://localhost:${PORT}`);
  try {
    if (url.pathname === "/" || url.pathname === "/index.html") {
      res.writeHead(200, { "content-type": "text/html; charset=utf-8" });
      return res.end(await readFile(new URL("./public/index.html", import.meta.url)));
    }
    if (url.pathname === "/api/quote") {
      const amount = url.searchParams.get("amount") || "1";
      const from = url.searchParams.get("from") === "USDT" ? "USDT" : "TON";
      const slippage = url.searchParams.get("slippage") || "0.01";
      if (!["0.001", "0.005", "0.01", "0.03"].includes(slippage)) return json(res, 400, { error: "slippage tidak didukung" });
      return json(res, 200, await cached(`q:${from}:${amount}:${slippage}`, () => quote({ amount, from, slippage })));
    }
    if (url.pathname === "/api/ladder") {
      const from = url.searchParams.get("from") === "USDT" ? "USDT" : "TON";
      return json(res, 200, await cached(`l:${from}`, () => ladder(["1", "10", "100", "1000"], from), 30000));
    }
    if (url.pathname === "/api/assets")
      return json(res, 200, await cached("assets", async () => [await getAsset("TON"), await getAsset("USDT")], 60000));
    if (url.pathname === "/api/health") return json(res, 200, { ok: true, app: "tukarroute-mvp", wallet: false });
    return json(res, 404, { error: "tidak ditemukan" });
  } catch (e) { return json(res, 502, { error: e.message }); }
}).listen(PORT, () => console.log(`TukarRoute MVP jalan di http://localhost:${PORT} (simulasi STON.fi, tanpa wallet)`));
