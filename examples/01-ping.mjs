#!/usr/bin/env node
/**
 * Example 01 — Ping (validate keystore)
 *
 * Loads your keystore, builds an authenticated client, and fetches the
 * bot's own Mixin profile. Run this first to confirm your keystore is
 * correct before trying any other example.
 *
 * Usage:
 *   node examples/01-ping.mjs --config=keystore.json
 */

import { readFileSync } from "fs";
import { MixinApi } from "@mixin.dev/mixin-node-sdk";

const args = Object.fromEntries(
  process.argv.slice(2).map((a) => {
    const [k, ...v] = a.replace(/^--/, "").split("=");
    return [k, v.join("=")];
  })
);

if (!args.config) {
  console.error("Usage: node examples/01-ping.mjs --config=keystore.json");
  process.exit(1);
}

const keystore = JSON.parse(readFileSync(args.config, "utf8"));
const client = MixinApi({ keystore });

const me = await client.user.profile();

console.log("── Bot Profile ──────────────────────────");
console.log("user_id        :", me.user_id);
console.log("full_name      :", me.full_name);
console.log("identity_number:", me.identity_number);
console.log("avatar_url     :", me.avatar_url);
console.log("────────────────────────────────────────");
console.log("✓ Keystore is valid");
