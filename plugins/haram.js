import { ensureP, savePancingDB } from '../lib/fish.js';

// 🕶️ KERJA HARAM & BLACK MARKET (sistem baru). Kerja haram beri barang curi, barang dijual kat black market.
const JENIS = {
    curi:    { nama: 'Curi Kedai',        risiko: 0.35, barang: 'Barang Curi Kedai',  nilai: [5_000_000, 15_000_000] },
    seludup: { nama: 'Seludup Barang',    risiko: 0.45, barang: 'Kotak Seludup',      nilai: [20_000_000, 50_000_000] },
    rompak:  { nama: 'Rompak Bank Kecil', risiko: 0.60, barang: 'Wang Rompakan',      nilai: [80_000_000, 200_000_000] },
};
const BM = [
    { no: 1, nama: 'Joran Racun Laut ☠️', harga: 50_000_000, ket: 'BAHAYA: luck 20%, rare 10%. Setiap tangkapan ada 2% peluang polis tangkap.', pasang: pd => { pd.rod = { nama: 'Joran Racun Laut', buff_luck: 20, buff_rare: 10, bahaya: true, buff_mitos: 0, buff_rare_base: 0 }; } },
    { no: 2, nama: 'Umpan Ubat Pikat 🧪', harga: 5_000_000, ket: 'Bonus tangkapan 25%, 30 guna.', pasang: pd => { pd.umpan = { nama: 'Umpan Ubat Pikat', qty: 30, bonus_all: 0.25 }; } },
    { no: 3, nama: 'Jala Lanun 🏴‍☠️', harga: 80_000_000, ket: 'Tangkap 3-8 ikan, 20 guna, peluang Legend naik.', pasang: pd => { pd.jala = { nama: 'Jala Lanun', qty: 20, min_tangkapan: 3, max_tangkapan: 8, bonus_legend: 0.01 }; } },
    { no: 4, nama: 'Reel Kuasa Gelap ⚡', harga: 30_000_000, ket: 'Buff mitos 10%.', pasang: pd => { pd.reel = { nama: 'Reel Kuasa Gelap', buff_mitos: 10 }; } },
    { no: 5, nama: 'Peta Harta Karun 🗺️', harga: 2_000_000, ket: 'Reset cooldown kerja haram sekali.', pasang: null },
    { no: 6, nama: 'Pelindung Lokap 🛡️', harga: 10_000_000, ket: 'Sekali kantoi, tak masuk lokap.', pasang: null },
    { no: 7, nama: 'Kit Hack 💻', harga: 20_000_000, ket: 'Dijual 12 malam - 7 pagi sahaja. 1 kit = 1 cubaan hack.', pasang: null, malam: true },
];
const cooldownHaram = new Map();
const COOLDOWN = 30 * 60 * 1000;
const rawak = ([a, b]) => Math.floor(a + Math.random() * (b - a));
const rp = n => `RM ${Number(n).toLocaleString('en-US')}`;

export default {
    name: 'haram_dalaman',
    alias: [],
    category: 'haram',
    execute: async ({ sock, m, user, db, args }) => {
        const jid = m.key.remoteJid;
        const sender = m.senderJid || m.key.participant || jid;
        const jenis = JENIS[(args[0] || '').toLowerCase()];
        if (!jenis) {
            const senarai = Object.entries(JENIS).map(([k, v]) => `• \`.haram ${k}\` — ${v.nama} (risiko ${Math.round(v.risiko * 100)}%)`).join('\n');
            return sock.sendMessage(jid, { text: `🕶️ *KERJA HARAM*\n━━━━━━━━━━━━━━━━━━━━\n${senarai}\n━━━━━━━━━━━━━━━━━━━━\nBarang hasil kerja dijual di \`.bm_baru\`. Jual semua dengan \`.jual_haram\`.` }, { quoted: m });
        }
        const now = Date.now(), sedia = cooldownHaram.get(sender) || 0;
        if (now - sedia < COOLDOWN) return sock.sendMessage(jid, { text: `⏳ Tunggu ${Math.ceil((COOLDOWN - (now - sedia)) / 60000)} minit lagi.` }, { quoted: m });
        if (user.jail?.status && (user.jail.release_at || 0) > now) return sock.sendMessage(jid, { text: '⛓️ Awak masih dalam lokap.' }, { quoted: m });
        cooldownHaram.set(sender, now);
        user.haram_stok = Array.isArray(user.haram_stok) ? user.haram_stok : [];
        if (Math.random() >= jenis.risiko) {
            const nilai = rawak(jenis.nilai);
            user.haram_stok.push({ nama: jenis.barang, nilai });
            await db.saveUser(user);
            return sock.sendMessage(jid, { text: `🕶️ *${jenis.nama.toUpperCase()} BERJAYA!*\n━━━━━━━━━━━━━━━━━━━━\n📦 Dapat: ${jenis.barang} (nilai ${rp(nilai)})\n💡 Jual di \`.bm_baru\` guna \`.jual_haram\`.` }, { quoted: m });
        }
        if (user.pelindung > 0) {
            user.pelindung -= 1; await db.saveUser(user);
            return sock.sendMessage(jid, { text: `🛡️ Hampir kantoi! Pelindung Lokap selamatkan awak. Tiada denda.` }, { quoted: m });
        }
        const denda = Math.floor((Number(user.wallet) || 0) * 0.10);
        user.wallet = Math.max(0, (Number(user.wallet) || 0) - denda);
        user.jail = { status: true, release_at: now + 30 * 60 * 1000 };
        await db.saveUser(user);
        return sock.sendMessage(jid, { text: `🚨 *KANTOI!* ${jenis.nama} gagal.\n⛓️ Lokap 30 minit.\n💸 Denda ${rp(denda)}.` }, { quoted: m });
    },
};

export const bmPlugin = {
    name: 'blackmarket_dalaman',
    alias: [],
    category: 'haram',
    // args[0]: kosong = senarai; 'jual' = jual semua stok; nombor = beli barang
    execute: async ({ sock, m, user, db, args = [] }) => {
        const jid = m.key.remoteJid;
        const sender = m.senderJid || m.key.participant || jid;
        const jam = Number(new Intl.DateTimeFormat('en-GB', { timeZone: 'Asia/Kuala_Lumpur', hour: '2-digit', hour12: false }).format(new Date())) % 24;
        if (!(jam >= 0 && jam < 7)) return sock.sendMessage(jid, { text: '🌙 *BLACK MARKET TUTUP*\nBuka setiap hari dari *12 malam hingga 7 pagi* sahaja. Datang balik lepas tu.' }, { quoted: m });
        const arah = String(args[0] || '').toLowerCase();
        if (arah === 'jual') {
            const stok = Array.isArray(user.haram_stok) ? user.haram_stok : [];
            if (!stok.length) return sock.sendMessage(jid, { text: 'Tiada barang haram untuk dijual. Cuba `.kerja_haram curi` dulu.' }, { quoted: m });
            const jumlah = stok.reduce((x, b) => x + (Number(b.nilai) || 0), 0);
            user.wallet = (Number(user.wallet) || 0) + jumlah; user.haram_stok = [];
            await db.saveUser(user);
            return sock.sendMessage(jid, { text: `💰 Jual ${stok.length} barang haram. Dapat ${rp(jumlah)}.` }, { quoted: m });
        }
        if (arah && /^\d+$/.test(arah)) {
            const item = BM.find(b => b.no === parseInt(arah));
            if (!item) return sock.sendMessage(jid, { text: '❌ Nombor barang tak wujud. Taip `.blackmarket` untuk senarai.' }, { quoted: m });
            if ((Number(user.wallet) || 0) < item.harga) return sock.sendMessage(jid, { text: `❌ Wallet tak cukup. Perlu ${rp(item.harga)}.` }, { quoted: m });
            user.wallet -= item.harga;
            if (item.no === 5) cooldownHaram.delete(sender);
            if (item.no === 6) user.pelindung = (user.pelindung || 0) + 1;
            if (item.no === 7) user.kit_hack = (user.kit_hack || 0) + 1;
            if (item.pasang) { const pd = ensureP(sender); item.pasang(pd); savePancingDB(); }
            await db.saveUser(user);
            return sock.sendMessage(jid, { text: `🕶️ Beli *${item.nama}* dengan ${rp(item.harga)}.\n${item.ket}` }, { quoted: m });
        }
        const senarai = BM.map(b => `${b.no}. ${b.nama} — ${rp(b.harga)}\n   _${b.ket}_`).join('\n');
        return sock.sendMessage(jid, { text: `🕶️ *BLACK MARKET*\n━━━━━━━━━━━━━━━━━━━━\n${senarai}\n━━━━━━━━━━━━━━━━━━━━\nBeli: \`.blackmarket 1\`\nJual stok: \`.blackmarket jual\`` }, { quoted: m });
    },
};
