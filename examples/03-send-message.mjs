#!/usr/bin/env node
/**
 * Example 03 — Send a Direct Message
 *
 * Sends a PLAIN_TEXT message to a Mixin user by their user_id.
 * To send a message to yourself (the bot), pass the bot's own user_id
 * (the same as app_id in the keystore).
 *
 * Usage:
 *   # Send to yourself (bot talks to itself — visible in Messenger)
 *   node examples/03-send-message.mjs --config=keystore.json --text="Hello from bot"
 *
 *   # Send to a specific user
 *   node examples/03-send-message.mjs --config=keystore.json --to=USER_ID --text="Hello"
 */

import { readFileSync } from "fs";
import { MixinApi } from "@mixin.dev/mixin-node-sdk";

const args = Object.fromEntries(
  process.argv.slice(2).map((a) => {
    const [k, ...v] = a.replace(/^--/, "").split("=");
    return [k, v.join("=")];
  })
);

if (!args.config || !args.text) {
  console.error("Usage: node examples/03-send-message.mjs --config=keystore.json --text=MESSAGE [--to=USER_ID]");
  process.exit(1);
}

const keystore = JSON.parse(readFileSync(args.config, "utf8"));
const client = MixinApi({ keystore });

// Default recipient is the bot itself
const recipientId = args.to || keystore.app_id;

await client.message.sendText(recipientId, args.text);

console.log(`✓ Message sent to ${recipientId}`);
console.log(`  text: ${args.text}`);
