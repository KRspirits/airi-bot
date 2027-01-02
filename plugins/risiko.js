// 🎲 KERJA HARAM: 4 jenis, risiko & ganjaran berbeza. Kantoi = lokap & denda 10% wallet.
const cooldownRisiko = new Map();
const COOLDOWN = 30 * 60 * 1000;
const JENIS = {
    pecah_kedai: { nama: 'Pecah Kedai Runcit', peluang: 0.70, min: 200_000, max: 800_000, lokap: 10 },
    rompak_kereta: { nama: 'Rompak Kereta', peluang: 0.60, min: 1_000_000, max: 3_000_000, lokap: 20 },
    seludup: { nama: 'Seludup Barang', peluang: 0.45, min: 3_000_000, max: 8_000_000, lokap: 30 },
    rompak_bank: { nama: 'Rompak Bank', peluang: 0.25, min: 10_000_000, max: 30_000_000, lokap: 60 },
};
const rnd = (a, b) => Math.floor(a + Math.random() * (b - a));

export default {
    name: 'risiko',
    alias: ['kerja_risiko'],
    category: 'kerja',
    execute: async ({ sock, m, user, db, args }) => {
        const jid = m.key.remoteJid;
        const sender = m.senderJid || m.key.participant || jid;
        const now = Date.now();
        const pilihan = (args?.[0] || '').toLowerCase();
        if (!pilihan) {
            const senarai = Object.entries(JENIS).map(([k, j]) => `• \`.risiko ${k}\` — ${j.nama} (peluang ${Math.round(j.peluang * 100)}%, RM ${(j.min / 1e6).toFixed(1)}j–${(j.max / 1e6).toFixed(1)}j)`).join('\n');
            return sock.sendMessage(jid, { text: `🕶️ *KERJA HARAM*\n━━━━━━━━━━━━━━━━━━━━\n${senarai}\n━━━━━━━━━━━━━━━━━━━━\n_Kantoi = lokap & denda 10%. Cooldown 30 minit._` }, { quoted: m });
        }
        const jenis = JENIS[pilihan];
        if (!jenis) return sock.sendMessage(jid, { text: '❌ Jenis kerja tak wujud. Taip `.risiko` untuk senarai.' }, { quoted: m });
        const sedia = cooldownRisiko.get(sender) || 0;
        if (now - sedia < COOLDOWN) return sock.sendMessage(jid, { text: `⏳ Tunggu ${Math.ceil((COOLDOWN - (now - sedia)) / 60000)} minit lagi.` }, { quoted: m });
        if (user.jail?.status && (user.jail.release_at || 0) > now) return sock.sendMessage(jid, { text: '⛓️ Awak masih dalam lokap.' }, { quoted: m });
        cooldownRisiko.set(sender, now);
        if (Math.random() < jenis.peluang) {
            const hasil = rnd(jenis.min, jenis.max);
            user.wallet = (Number(user.wallet) || 0) + hasil;
            await db.saveUser(user);
            return sock.sendMessage(jid, { text: `💼 *${jenis.nama.toUpperCase()} BERJAYA!*\n💰 Hasil: RM ${hasil.toLocaleString('en-US')}\n👛 Wallet: RM ${Number(user.wallet).toLocaleString('en-US')}` }, { quoted: m });
        }
        const denda = Math.floor((Number(user.wallet) || 0) * 0.10);
        user.wallet = Math.max(0, (Number(user.wallet) || 0) - denda);
        user.jail = { status: true, release_at: now + jenis.lokap * 60000 };
        await db.saveUser(user);
        return sock.sendMessage(jid, { text: `🚨 *KANTOI!* ${jenis.nama}\n⛓️ Lokap ${jenis.lokap} minit.\n💸 Denda: RM ${denda.toLocaleString('en-US')}\n_Guna \`.peguam\` untuk cuba bebaskan._` }, { quoted: m });
    },
};
