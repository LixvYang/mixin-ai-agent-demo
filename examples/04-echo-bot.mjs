#!/usr/bin/env node
/**
 * Example 04 — Blaze Echo Bot
 *
 * Connects to Mixin's Blaze WebSocket (wss://blaze.mixin.one) and echoes
 * back every PLAIN_TEXT message it receives. This is the foundation for
 * any message-driven AI agent.
 *
 * Run this, then open Mixin Messenger and send a message to your bot —
 * it will reply with "echo: <your message>".
 *
 * Press Ctrl+C to stop.
 *
 * Usage:
 *   node examples/04-echo-bot.mjs --config=keystore.json
 */

import { readFileSync } from "fs";
import { MixinApi } from "@mixin.dev/mixin-node-sdk";
import { BlazeKeystoreClient } from "@mixin.dev/mixin-node-sdk/blaze";

const args = Object.fromEntries(
  process.argv.slice(2).map((a) => {
    const [k, ...v] = a.replace(/^--/, "").split("=");
    return [k, v.join("=")];
  })
);

if (!args.config) {
  console.error("Usage: node examples/04-echo-bot.mjs --config=keystore.json");
  process.exit(1);
}

const keystore = JSON.parse(readFileSync(args.config, "utf8"));
const client = MixinApi({ keystore });

const handler = {
  onMessage: async (msg) => {
    const preview = msg.data_base64?.slice(0, 80) ?? "";
    console.log(`[${new Date().toISOString()}] [${msg.category}] from ${msg.user_id}: ${preview}`);

    if (msg.category === "PLAIN_TEXT") {
      const text = Buffer.from(msg.data_base64, "base64").toString("utf8");
      await client.message.sendText(msg.user_id, `echo: ${text}`);
    }
  },
  onAckReceipt: async () => {},
};

console.log("Connecting to Blaze WebSocket... (Ctrl+C to stop)");
const blaze = BlazeKeystoreClient(keystore, { parse: true, syncAck: true });
blaze.loop(handler);
