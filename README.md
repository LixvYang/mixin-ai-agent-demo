# mixin-ai-agent-demo

Runnable Node.js examples for building AI agents on [Mixin Network](https://mixin.one).

Each example is self-contained and progressively introduces one concept. Run them in order, or jump directly to the one you need.

## Prerequisites

- Node.js ≥ 20
- A Mixin bot keystore (see [Setup](#setup) below)

## Setup

**1. Clone and install**

```bash
git clone https://github.com/LixvYang/mixin-ai-agent-demo.git
cd mixin-ai-agent-demo
npm install
```

**2. Create your keystore**

Go to [developers.mixin.one](https://developers.mixin.one), create an app, and export its keystore. Then:

```bash
cp keystore.example.json keystore.json
# Fill in keystore.json with your real values
```

Your `keystore.json` should look like:

```json
{
  "app_id": "your-app-uuid",
  "session_id": "your-session-uuid",
  "server_public_key": "hex...",
  "session_private_key": "hex...",
  "spend_private_key": "hex..."
}
```

> `keystore.json` is in `.gitignore` — it will never be committed.

## Examples

### 01 — Ping (validate keystore)

Fetches the bot's own Mixin profile. Run this first to confirm your keystore works.

```bash
node examples/01-ping.mjs --config=keystore.json
```

Expected output:
```
── Bot Profile ──────────────────────────
user_id        : 3a7ab4e9-...
full_name      : My Bot
identity_number: 7000105196
✓ Keystore is valid
```

### 02 — Safe Balance

Lists all asset balances held by the bot's Safe wallet.

```bash
node examples/02-balance.mjs --config=keystore.json

# Filter to one asset
node examples/02-balance.mjs --config=keystore.json --asset=c94ac88f-4671-3976-b60a-09064f1811e8
```

> The bot's wallet starts empty. Open Mixin Messenger, search for the bot's
> identity number (shown by 01-ping), and send it some assets before running this.

### 03 — Send Message

Sends a text message to a user. Defaults to the bot itself.

```bash
# Bot talks to itself (visible in Mixin Messenger)
node examples/03-send-message.mjs --config=keystore.json --text="Hello from my bot"

# Send to a specific user
node examples/03-send-message.mjs --config=keystore.json --to=USER_ID --text="Hello"
```

### 04 — Echo Bot (Blaze WebSocket)

Listens for incoming messages and echoes them back. This is the foundation for any message-driven AI agent.

```bash
node examples/04-echo-bot.mjs --config=keystore.json
```

Send any message to the bot in Mixin Messenger — it will reply with `echo: <your message>`. Press `Ctrl+C` to stop.

### 05 — Safe Transfer

Transfers an asset to another user. Requires `spend_private_key` in the keystore.

```bash
node examples/05-transfer.mjs \
  --config=keystore.json \
  --to=RECIPIENT_USER_ID \
  --asset=c94ac88f-4671-3976-b60a-09064f1811e8 \
  --amount=0.001
```

Common asset IDs:

| Symbol | Asset ID |
|--------|----------|
| XIN    | `c94ac88f-4671-3976-b60a-09064f1811e8` |
| BTC    | `c6d0c728-2624-429b-8e0d-d9d19b6592fa` |
| ETH    | `43d61dcd-e413-450d-80b8-101d5e903357` |
| USDT (ERC-20) | `4d8c508b-91c5-375b-92b0-ee702ed2dac5` |

> The bot must hold the asset first. Use `02-balance.mjs` to check balances.

## Keystore field reference

| Field | Purpose | Required for |
|-------|---------|--------------|
| `app_id` | The bot's user ID | Every API call |
| `session_id` | Session identifier | Every API call |
| `session_private_key` | Signs request JWTs (EdDSA) | Every API call |
| `server_public_key` | Encrypts PIN payloads | PIN / Safe registration |
| `spend_private_key` | Signs Safe transactions | Transfers, withdrawals |

## Further reading

- [Mixin Developer Docs](https://developers.mixin.one/docs)
- [mixin-node-sdk](https://github.com/MixinNetwork/bot-api-nodejs-client)
- [mixin-skills](https://github.com/LixvYang/mixin-skills) — Claude Code skills for Mixin development
