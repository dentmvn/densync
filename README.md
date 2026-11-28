# 🚀 NEW UPDATE BAILEYS FOR DEVELOPER

Introducing **DenSync**, an enhanced Baileys library built for developers who want better stability, optimized performance, and a smoother development experience.

---

## 📦 INSTALLATION

```bash
npm install
```

### `package.json`
```json
{
  "dependencies": {
    "@whiskeysockets/baileys": "npm:densync@1.0.0",
    "pino": "^8.0.0",
    "qrcode-terminal": "^0.12.0"
    "jimp": "^1.6.1"
  }
}
```

### `index.js`
```js
const {
    default: makeWASocket,
    prepareWAMessageMedia,
    useMultiFileAuthState,
    DisconnectReason,
    generateWAMessage,
    proto,
    generateWAMessageFromContent,
    generateWAMessageContent,
    waUploadToServer,
    generateRandomMessageId,
    fetchLatestBaileysVersion,
    Browsers
} = require("@whiskeysockets/baileys");
```

---

## ✨ Features & Enhancements

- ✅ Message Handling Optimization
- ✅ Support All Message Types
- ✅ Auto Join Channel WA
- ✅ Error 428 Handling
- ✅ Connection Stability & Auto Reconnect
- ✅ GSM V2 Support
- ✅ Custom Pairing Code Support
- ✅ QR Code Support
- ✅ Anti Spam Protection
- ✅ Node.js 20+

---

## 🔗 Login Methods

### QR Code
```bash
node index.js
# Pilih 1 → scan QR pakai kamera WA
```

### Pairing Code
```bash
node index.js
# Pilih 2 → masukkan nomor → input kode di WA
# Buka WA → Perangkat Tertaut → Tautkan dengan nomor telepon
```

---

## 📡 Relay Message

```js
await sock.relayMessage(m.chat, {
    text: "DenSync"
  }, { participantsList: [] }
);
```

---

## ⚡ Quick Start

```bash
git clone https://github.com/dentmvn/densync
cd densync
npm install
node index.js
```

---

## 🛡️ Anti Disconnect Config

```js
keepAliveIntervalMs: 10_000,
retryRequestDelayMs: 2000,
maxMsgRetryCount: 5,
```

---

_Productoin by dentmvn_
