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
    makeCacheableSignalKeyStore,
    Browsers
} = require("@whiskeysockets/baileys")

const pino = require('pino')
const qrcode = require('qrcode-terminal')
const readline = require('readline')
const { handleMessage } = require('./handler')

const logger = pino({ level: 'silent' })

// ── Link Channel WA (ganti dengan link channel kamu) ──
const AUTO_JOIN_CHANNELS = [
  'https://whatsapp.com/channel/GANTI_LINK_CHANNEL_KAMU_DISINI',
  // tambah channel lain di bawah ini jika ada:
  // 'https://whatsapp.com/channel/CHANNEL_2',
  // 'https://whatsapp.com/channel/CHANNEL_3',
]

function question(prompt) {
  const rl = readline.createInterface({
    input: process.stdin,
    output: process.stdout
  })
  return new Promise(resolve => {
    rl.question(prompt, (answer) => {
      rl.close()
      resolve(answer.trim())
    })
  })
}

async function autoJoinChannels(sock) {
  for (const link of AUTO_JOIN_CHANNELS) {
    try {
      const code = link.split('/').pop()
      await sock.groupAcceptInvite(code)
      console.log(`[✓] Auto join channel berhasil: ${code}`)
      await new Promise(r => setTimeout(r, 1500)) // delay antar join
    } catch (err) {
      console.log(`[x] Gagal join channel: ${err.message}`)
    }
  }
}

async function startBot() {
  const { state, saveCreds } = await useMultiFileAuthState('./session')
  const { version } = await fetchLatestBaileysVersion()

  let usePairingCode = false
  let phoneNumber = ''

  if (!state.creds.registered) {
    const method = await question(`
╔════════════════════════════╗
║   🚀 DENSYNC WA BOT        ║
║   Pilih metode login:      ║
║   1. QR Code               ║
║   2. Pairing Code          ║
╚════════════════════════════╝
Pilih (1/2): `)

    if (method === '2') {
      usePairingCode = true
      phoneNumber = await question('Masukkan nomor WA (contoh: 628123456789): ')
      phoneNumber = phoneNumber.replace(/[^0-9]/g, '')
    }
  }

  const sock = makeWASocket({
    version,
    logger,
    auth: {
      creds: state.creds,
      keys: makeCacheableSignalKeyStore(state.keys, logger),
    },
    printQRInTerminal: false,
    browser: Browsers.ubuntu('Chrome'),
    syncFullHistory: false,
    markOnlineOnConnect: true,
    keepAliveIntervalMs: 10_000,
    retryRequestDelayMs: 2000,
    maxMsgRetryCount: 5,
    getMessage: async () => ({ conversation: '' }),
  })

  if (usePairingCode && !sock.authState.creds.registered) {
    try {
      await new Promise(r => setTimeout(r, 2000))
      const code = await sock.requestPairingCode(phoneNumber)
      console.log('\n╔════════════════════════════╗')
      console.log(`║  PAIRING CODE: ${code}  ║`)
      console.log('╚════════════════════════════╝')
      console.log('Buka WA → Perangkat Tertaut → Tautkan dengan nomor\n')
    } catch (err) {
      console.error('[x] Gagal dapat pairing code:', err.message)
      process.exit(1)
    }
  }

  sock.ev.on('connection.update', async (update) => {
    const { connection, lastDisconnect, qr } = update

    if (qr && !usePairingCode) {
      console.clear()
      console.log('=== Scan QR Code ===')
      qrcode.generate(qr, { small: true })
    }

    if (connection === 'close') {
      const code = lastDisconnect?.error?.output?.statusCode
      const shouldReconnect = code !== DisconnectReason.loggedOut
      console.log(`[!] Koneksi putus. Kode: ${code}`)
      if (shouldReconnect) {
        console.log('[~] Reconnecting...')
        setTimeout(startBot, 3000)
      } else {
        console.log('[x] Logged out. Hapus folder session/ lalu restart.')
        process.exit(0)
      }
    }

    if (connection === 'open') {
      console.log('[✓] DENSYNC Bot Terhubung!')
      // Auto join semua channel saat bot connect
      await autoJoinChannels(sock)
    }
  })

  sock.ev.on('creds.update', saveCreds)

  sock.ev.on('messages.upsert', async ({ messages, type }) => {
    if (type !== 'notify') return
    for (const msg of messages) {
      if (!msg.message) continue
      await handleMessage(sock, msg)
    }
  })

  sock.ev.on('group-participants.update', async ({ id, action }) => {
    if (action === 'add') {
      console.log(`[+] Bot ditambahkan ke grup: ${id}`)
    }
  })

  sock.ev.on('call', async (calls) => {
    for (const call of calls) {
      await sock.rejectCall(call.id, call.from)
    }
  })
}

startBot()
