const sleep = (ms) => new Promise(r => setTimeout(r, ms))

function extractText(msg) {
  const m = msg.message
  return (
    m?.conversation ||
    m?.extendedTextMessage?.text ||
    m?.imageMessage?.caption ||
    m?.videoMessage?.caption ||
    m?.documentMessage?.caption ||
    m?.buttonsResponseMessage?.selectedButtonId ||
    m?.listResponseMessage?.singleSelectReply?.selectedRowId ||
    m?.templateButtonReplyMessage?.selectedId ||
    ''
  )
}

async function joinChannel(sock, inviteLink) {
  try {
    const code = inviteLink.split('/').pop()
    await sock.groupAcceptInvite(code)
    console.log('[✓] Berhasil join:', code)
  } catch (err) {
    console.error('[x] Gagal join:', err.message)
  }
}

async function handleMessage(sock, msg) {
  const jid = msg.key.remoteJid
  if (msg.key.fromMe) return

  const msgType = Object.keys(msg.message)[0]
  const body = extractText(msg)

  console.log(`[MSG] ${jid} | ${msgType} | "${body}"`)

  // Auto join channel jika ada link
  if (body.includes('chat.whatsapp.com') || body.includes('whatsapp.com/channel')) {
    await joinChannel(sock, body.trim())
    return
  }

  switch (msgType) {
    case 'conversation':
    case 'extendedTextMessage':
      await handleText(sock, msg, jid, body)
      break
    case 'imageMessage':
      await sock.sendMessage(jid, { text: '📸 Gambar diterima!' }, { quoted: msg, noSelfSync: true })
      break
    case 'videoMessage':
      await sock.sendMessage(jid, { text: '🎥 Video diterima!' }, { quoted: msg, noSelfSync: true })
      break
    case 'audioMessage':
      await sock.sendMessage(jid, { text: '🎵 Audio diterima!' }, { quoted: msg, noSelfSync: true })
      break
    case 'documentMessage':
      await sock.sendMessage(jid, { text: '📄 Dokumen diterima!' }, { quoted: msg, noSelfSync: true })
      break
    case 'stickerMessage':
      await sock.sendMessage(jid, { text: '🎉 Stiker diterima!' }, { quoted: msg, noSelfSync: true })
      break
    case 'locationMessage':
      await sock.sendMessage(jid, { text: '📍 Lokasi diterima!' }, { quoted: msg, noSelfSync: true })
      break
    case 'contactMessage':
    case 'contactsArrayMessage':
      await sock.sendMessage(jid, { text: '👤 Kontak diterima!' }, { quoted: msg, noSelfSync: true })
      break
    case 'reactionMessage':
      break
    case 'pollCreationMessage':
    case 'pollCreationMessageV2':
    case 'pollCreationMessageV3':
      await sock.sendMessage(jid, { text: '📊 Polling diterima!' }, { quoted: msg, noSelfSync: true })
      break
    case 'listMessage':
      await sock.sendMessage(jid, { text: '📋 List diterima!' }, { quoted: msg, noSelfSync: true })
      break
    default:
      console.log(`[?] Tipe tidak dikenal: ${msgType}`)
  }
}

async function handleText(sock, msg, jid, text) {
  const lower = text.toLowerCase().trim()
  await sleep(300)

  if (lower === '!ping') {
    await sock.sendMessage(jid, { text: '🏓 Pong! DENSYNC aktif!' }, { quoted: msg, noSelfSync: true })

  } else if (lower === '!menu') {
    const menu = `╔════════════════════╗
║   🚀 DENSYNC BOT   ║
╚════════════════════╝

📋 *MENU UTAMA*

!ping  - Cek koneksi bot
!menu  - Lihat menu ini
!info  - Info bot
!owner - Kontak owner

_Kirim link WA untuk auto join channel_ 🔗`
    await sock.sendMessage(jid, { text: menu }, { quoted: msg, noSelfSync: true })

  } else if (lower === '!info') {
    const info = `🤖 *DENSYNC BOT*

▸ Versi: 1.0.0
▸ Library: densync
▸ Status: Online ✅
▸ Support: All Message Types
▸ Auto Join: Channel & Grup
▸ Login: QR & Pairing Code`
    await sock.sendMessage(jid, { text: info }, { quoted: msg, noSelfSync: true })

  } else if (lower === '!owner') {
    await sock.sendMessage(jid, { text: '👤 Owner: dentmvn\n📦 GitHub: github.com/dentmvn/densync' }, { quoted: msg, noSelfSync: true })
  }
}

module.exports = { handleMessage }
