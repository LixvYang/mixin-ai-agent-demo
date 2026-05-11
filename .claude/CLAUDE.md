# mixin-ai-agent-demo

Runnable Node.js examples for building AI agents on Mixin Network.

## Project layout

```
examples/
  01-ping.mjs           validate keystore → get bot profile
  02-balance.mjs        query Safe UTXO balances
  03-send-message.mjs   send a direct text message
  04-echo-bot.mjs       Blaze WebSocket echo bot
  05-transfer.mjs       Safe asset transfer (requires spend_private_key)

.claude/skills/         mixin-skills loaded for this project
.agents/skills/         canonical skill files (symlinked from .claude/skills/)
```

## Running examples

```bash
npm install
node examples/01-ping.mjs --config=keystore.json
```

All examples take `--config=<path-to-keystore.json>`. See each file's top comment for full usage.

## Keystore

Copy `keystore.example.json` → `keystore.json` and fill in your credentials from
https://developers.mixin.one. The file is gitignored and never committed.

## Skills

This project ships with [mixin-skills](https://github.com/LixvYang/mixin-skills) pre-installed.
Skills are loaded from `.claude/skills/` and cover:

- `mixin-bot` — keystore auth, messaging, Blaze WebSocket
- `mixin-safe` — UTXO transfers, balances, address encoding
- `mixin-oauth` — OAuth authorization flow
- `mixin-architecture` — SDK overview and protocol concepts
- `mixin-computer` — Mixin Computer / MVM
- `mixin-mtg-multisig` — MTG multi-party signing
