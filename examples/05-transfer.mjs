#!/usr/bin/env node
/**
 * Example 05 — Safe Transfer
 *
 * Transfers an amount of a specific asset to a recipient user.
 * Requires spend_private_key in the keystore to sign the Safe transaction.
 *
 * NOTE: The bot must hold the asset before it can send it.
 * Use 02-balance.mjs to see what the bot currently holds, then send
 * some assets to the bot in Mixin Messenger before running this.
 *
 * Usage:
 *   node examples/05-transfer.mjs \
 *     --config=keystore.json \
 *     --to=RECIPIENT_USER_ID \
 *     --asset=ASSET_ID \
 *     --amount=0.001
 *
 * Common asset IDs:
 *   BTC  : c6d0c728-2624-429b-8e0d-d9d19b6592fa
 *   ETH  : 43d61dcd-e413-450d-80b8-101d5e903357
 *   USDT : 4d8c508b-91c5-375b-92b0-ee702ed2dac5  (ERC-20)
 *   XIN  : c94ac88f-4671-3976-b60a-09064f1811e8
 */

import { readFileSync } from "fs";
import {
  MixinApi,
  buildSafeTransaction,
  buildSafeTransactionRecipient,
  encodeSafeTransaction,
  getUnspentOutputsForRecipients,
  signSafeTransaction,
} from "@mixin.dev/mixin-node-sdk";
import BigNumber from "bignumber.js";
import { v4 as uuidv4 } from "uuid";

const args = Object.fromEntries(
  process.argv.slice(2).map((a) => {
    const [k, ...v] = a.replace(/^--/, "").split("=");
    return [k, v.join("=")];
  })
);

if (!args.config || !args.to || !args.asset || !args.amount) {
  console.error(
    "Usage: node examples/05-transfer.mjs --config=keystore.json " +
    "--to=USER_ID --asset=ASSET_ID --amount=0.001"
  );
  process.exit(1);
}

const keystore = JSON.parse(readFileSync(args.config, "utf8"));
if (!keystore.spend_private_key) {
  console.error("Error: spend_private_key is missing from keystore.json");
  process.exit(1);
}

const client = MixinApi({ keystore });
const amount = new BigNumber(args.amount);

// 1. Collect unspent UTXOs for this asset
let offset = 0;
const all = [];
while (true) {
  const outputs = await client.utxo.safeOutputs({
    limit: 500,
    members: [keystore.app_id],
    threshold: 1,
    state: "unspent",
    asset: args.asset,
    offset,
  });
  all.push(...outputs);
  if (outputs.length < 500) break;
  offset = outputs[outputs.length - 1].sequence + 1;
}

const total = all.reduce((s, o) => s.plus(o.amount), new BigNumber(0));
if (total.lt(amount)) {
  console.error(`Insufficient balance: have ${total.toFixed(8)}, need ${amount.toFixed(8)}`);
  console.error("Tip: send some of this asset to the bot in Mixin Messenger first.");
  process.exit(1);
}

// 2. Build transaction
const traceId = uuidv4();
const recipient = buildSafeTransactionRecipient([args.to], 1, amount.toFixed(8));
const { utxos, change } = getUnspentOutputsForRecipients(all, [recipient]);

const allRecipients = [recipient];
if (change.gt(0)) {
  allRecipients.push(
    buildSafeTransactionRecipient([keystore.app_id], 1, change.toFixed(8))
  );
}

// 3. Ghost keys → build → verify → sign → submit
const ghosts = await client.utxo.ghostKey(allRecipients, traceId, keystore.spend_private_key);
const tx = buildSafeTransaction(utxos, allRecipients, ghosts, Buffer.alloc(0), []);
const raw = encodeSafeTransaction(tx);

const [verified] = await client.utxo.verifyTransaction([{ raw, request_id: traceId }]);
if (!verified?.views) {
  throw new Error("Transaction verification failed");
}

const signedRaw = signSafeTransaction(tx, verified.views, keystore.spend_private_key);
const [sent] = await client.utxo.sendTransactions([{ raw: signedRaw, request_id: traceId }]);

// Fetch asset name for display
const [assetMeta] = await client.safe.fetchAssets([args.asset]);

console.log("── Transfer Complete ────────────────────────────────────");
console.log(`  Asset  : ${assetMeta?.symbol ?? args.asset} (${assetMeta?.name ?? ""})`);
console.log(`  Amount : ${amount.toFixed(8)}`);
console.log(`  To     : ${args.to}`);
console.log(`  Tx hash: ${sent.transaction_hash}`);
console.log(`  Trace  : ${traceId}`);
console.log("─────────────────────────────────────────────────────────");
