#!/usr/bin/env node
/**
 * Example 02 — Safe Balance
 *
 * Queries all unspent Safe UTXOs and aggregates balances per asset.
 *
 * NOTE: The bot's wallet starts empty. To see a non-zero balance,
 * open Mixin Messenger, search for the bot's identity number
 * (shown by 01-ping.mjs), and send it any amount of any asset first.
 *
 * Usage:
 *   node examples/02-balance.mjs --config=keystore.json
 *   node examples/02-balance.mjs --config=keystore.json --asset=ASSET_ID
 *
 * Common asset IDs:
 *   BTC  : c6d0c728-2624-429b-8e0d-d9d19b6592fa
 *   ETH  : 43d61dcd-e413-450d-80b8-101d5e903357
 *   USDT : 4d8c508b-91c5-375b-92b0-ee702ed2dac5  (ERC-20)
 *   XIN  : c94ac88f-4671-3976-b60a-09064f1811e8
 */

import { readFileSync } from "fs";
import { MixinApi } from "@mixin.dev/mixin-node-sdk";
import BigNumber from "bignumber.js";

const args = Object.fromEntries(
  process.argv.slice(2).map((a) => {
    const [k, ...v] = a.replace(/^--/, "").split("=");
    return [k, v.join("=")];
  })
);

if (!args.config) {
  console.error("Usage: node examples/02-balance.mjs --config=keystore.json [--asset=ASSET_ID]");
  process.exit(1);
}

const keystore = JSON.parse(readFileSync(args.config, "utf8"));
const client = MixinApi({ keystore });

// Paginate all unspent UTXOs
const members = [keystore.app_id];
let offset = 0;
const all = [];
while (true) {
  const outputs = await client.utxo.safeOutputs({
    limit: 500,
    members,
    threshold: 1,
    state: "unspent",
    asset: args.asset || "",
    offset,
  });
  all.push(...outputs);
  if (outputs.length < 500) break;
  offset = outputs[outputs.length - 1].sequence + 1;
}

if (all.length === 0) {
  console.log("No unspent outputs found.");
  console.log("Tip: send some assets to this bot in Mixin Messenger first.");
  process.exit(0);
}

// Aggregate by asset_id
const byAsset = {};
for (const o of all) {
  const id = o.asset_id;
  if (!byAsset[id]) byAsset[id] = { amount: new BigNumber(0), count: 0 };
  byAsset[id].amount = byAsset[id].amount.plus(o.amount);
  byAsset[id].count++;
}

// Fetch asset metadata
const assetIds = Object.keys(byAsset);
const assets = await client.safe.fetchAssets(assetIds);
const meta = {};
for (const a of assets) meta[a.asset_id] = a;

console.log(`── Safe Balances (${assetIds.length} assets, ${all.length} outputs) ─────────`);
for (const id of assetIds) {
  const e = byAsset[id];
  const m = meta[id];
  console.log(
    `  ${(m?.symbol ?? "?").padEnd(8)} ${e.amount.toFixed(8).padStart(18)}  ` +
    `(${e.count} outputs)  ${m?.name ?? id}`
  );
}
console.log("───────────────────────────────────────────────────────────");
