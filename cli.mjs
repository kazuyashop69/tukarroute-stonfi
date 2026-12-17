#!/usr/bin/env node
import { quote, ladder, getAsset } from "./lib.mjs";
const args = process.argv.slice(2);
try {
  if (args.includes("--assets")) {
    console.log(JSON.stringify([await getAsset("TON"), await getAsset("USDT")], null, 2));
  } else if (args.includes("--ladder")) {
    const rows = await ladder(["1", "10", "100", "1000"], args.includes("--reverse") ? "USDT" : "TON");
    console.log("Tangga ukuran trade (simulasi STON.fi):");
    for (const r of rows)
      console.log(`  ${r.offerAmount} ${r.from} -> ${r.askAmount} ${r.to} | rate ${r.swapRate} | price impact ${r.priceImpact} | fee ${r.feePercent}`);
  } else {
    const amount = args.find(a => !a.startsWith("--")) || "1";
    const r = await quote({ amount, from: args.includes("--reverse") ? "USDT" : "TON" });
    console.log(`Quote STON.fi (simulasi, tanpa wallet):`);
    console.log(`  ${r.offerAmount} ${r.from} -> ${r.askAmount} ${r.to} (min ${r.minAskAmount} @ slippage ${r.slippageTolerance})`);
    console.log(`  rate ${r.swapRate} | price impact ${r.priceImpact} | fee ${r.feePercent} | gas est. ${r.gas?.estimatedGasTon} TON`);
    console.log(`  rute: ${r.route.join(" -> ")} | router ${r.routerAddress} v${r.routerVersion}`);
    console.log(`  waktu: ${r.quotedAt}`);
  }
} catch (e) { console.error("GAGAL:", e.message); process.exit(1); }
