// TukarRoute MVP — inti integrasi STON.fi (API publik, tanpa wallet/tanda tangan).
export const API = "https://api.ston.fi/v1";
export const ASSETS = {
  TON: { address: "EQAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAM9c", symbol: "TON", decimals: 9 },
  USDT: { address: "EQCxE6mUtQJKFnGfaROTKOt1lZbDiiX1kCixRv7Nw2Id_sDs", symbol: "USDT", decimals: 6 },
};
// Catatan: API STON.fi saat ini menampilkan aset native TON dengan simbol "GRAM"
// (kind: "Ton", decimals 9). Alamat & decimals di atas diverifikasi dari
// GET /v1/assets/{address} pada 2026-12-17. UI tetap menulis "TON (GRAM)".

export function toUnits(amount, decimals) {
  const s = String(amount).trim().replace(",", ".");
  if (!/^\d+(\.\d+)?$/.test(s)) throw new Error(`Jumlah tidak valid: ${amount}`);
  const [whole, frac = ""] = s.split(".");
  if (frac.length > decimals) throw new Error(`Terlalu banyak desimal (maks ${decimals})`);
  const units = BigInt(whole) * 10n ** BigInt(decimals) + BigInt(frac.padEnd(decimals, "0") || "0");
  if (units <= 0n) throw new Error("Jumlah harus > 0");
  return units.toString();
}

export function fromUnits(units, decimals, maxFrac = 6) {
  const v = BigInt(units);
  const base = 10n ** BigInt(decimals);
  const whole = v / base;
  let frac = (v % base).toString().padStart(decimals, "0").slice(0, maxFrac).replace(/0+$/, "");
  return frac ? `${whole}.${frac}` : whole.toString();
}

async function fetchJson(url, opts = {}, timeoutMs = 30000) {
  const ctrl = new AbortController();
  const t = setTimeout(() => ctrl.abort(), timeoutMs);
  try {
    const res = await fetch(url, { ...opts, signal: ctrl.signal, headers: { "user-agent": "tukarroute-mvp/0.1", ...(opts.headers || {}) } });
    const text = await res.text();
    let body; try { body = JSON.parse(text); } catch { body = { raw: text.slice(0, 500) }; }
    if (!res.ok) throw new Error(`STON.fi API ${res.status}: ${JSON.stringify(body).slice(0, 300)}`);
    return body;
  } finally { clearTimeout(t); }
}

export async function getAsset(key) {
  const a = ASSETS[key];
  const d = await fetchJson(`${API}/assets/${a.address}`);
  const asset = d.asset || d;
  return { key, address: a.address, apiSymbol: asset.symbol, displayName: asset.display_name,
           decimals: asset.decimals, kind: asset.kind, dexUsdPrice: asset.dex_usd_price };
}

/** Simulasi swap langsung via POST /v1/swap/simulate (dokumentasi resmi STON.fi). */
export async function quote({ amount = "1", from = "TON", slippage = "0.01" } = {}) {
  const to = from === "TON" ? "USDT" : "TON";
  const offer = ASSETS[from], ask = ASSETS[to];
  const units = toUnits(amount, offer.decimals);
  const qs = new URLSearchParams({ offer_address: offer.address, ask_address: ask.address,
                                   units, slippage_tolerance: String(slippage) });
  const sim = await fetchJson(`${API}/swap/simulate?${qs}`, { method: "POST" });
  return {
    pair: `${from}->${to}`, from, to,
    offerAmount: fromUnits(sim.offer_units, offer.decimals),
    askAmount: fromUnits(sim.ask_units, ask.decimals),
    minAskAmount: fromUnits(sim.min_ask_units, ask.decimals),
    swapRate: sim.swap_rate,
    priceImpact: sim.price_impact,
    feePercent: sim.fee_percent,
    feeUnits: sim.fee_units,
    slippageTolerance: sim.slippage_tolerance,
    recommendedSlippage: sim.recommended_slippage_tolerance,
    poolAddress: sim.pool_address,
    routerAddress: sim.router_address,
    routerVersion: sim.router ? `${sim.router.major_version}.${sim.router.minor_version}` : null,
    gas: sim.gas_params ? {
      forwardGasTon: fromUnits(sim.gas_params.forward_gas, 9),
      estimatedGasTon: fromUnits(sim.gas_params.estimated_gas_consumption, 9),
    } : null,
    route: [from, `Pool STON.fi ${String(sim.pool_address).slice(0, 6)}…${String(sim.pool_address).slice(-4)}`, to],
    quotedAt: new Date().toISOString(),
    disclaimer: "Simulasi saja. Bukan transaksi, tanpa wallet, tanpa deposit.",
  };
}

/** Tangga ukuran trade untuk melihat price impact membesar di nominal besar. */
export async function ladder(amounts = ["1", "10", "100", "1000"], from = "TON") {
  const out = [];
  for (const amount of amounts) out.push(await quote({ amount, from }));
  return out;
}
