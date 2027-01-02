import { ensureP, savePancingDB } from '../lib/fish.js';

// 🛒 PASARAN HARAM: barang curi & seludup. Harga mahal. Ada joran haram dengan buff luck sangat tinggi.
const BARANG = [
    { id: 1, nama: 'Joran Haram Berbisa 🎣', harga: 500_000_000, kesan: 'rod', rod: { nama: 'Joran Haram Berbisa', buff_luck: 0.50, buff_rare: 0.10 }, ket: 'Luck +50%! Kuat sangat, tapi harga & risiko tinggi.' },
    { id: 2, nama: 'Umpan Curi 🪱', harga: 20_000_000, kesan: 'umpan', umpan: { nama: 'Umpan Curi', qty: 20, bonus_all: 0.25 }, ket: 'Bonus tarik 25%, 20 kali guna.' },
    { id: 3, nama: 'Akuarium Curi 🐠', harga: 60_000_000, kesan: 'akuarium', akuarium: { nama: 'Akuarium Curi', luck_legend: 0.05, luck_secret: 0.02, ikan: [] }, ket: 'Luck Legend +5%, Secret +2%.' },
    { id: 4, nama: 'Kunci Lokap 🔑', harga: 30_000_000, kesan: 'bebas', ket: 'Keluar lokap serta-merta.' },
    { id: 5, nama: 'Pas Palsu 🪪', harga: 10_000_000, kesan: 'pas', ket: 'Denda kantoi dikurangkan (simpan untuk nanti).' },
];

export default {
    name: 'pasaran_haram',
    alias: ['pasar_haram'],
    category: 'kerja',
    execute: async ({ sock, m, user, db, args }) => {
        const jid = m.key.remoteJid;
        const sender = m.senderJid || m.key.participant || jid;
        const cmd = (args?.[0] || '').toLowerCase();
        if (cmd === 'beli') {
            const item = BARANG.find(b => String(b.id) === String(args[1]));
            if (!item) return sock.sendMessage(jid, { text: '❌ Nombor barang tak sah. Taip `.pasaran_haram`.' }, { quoted: m });
            if ((Number(user.wallet) || 0) < item.harga) return sock.sendMessage(jid, { text: `💸 Wallet tak cukup. Harga ${item.nama}: RM ${item.harga.toLocaleString('en-US')}.` }, { quoted: m });
            user.wallet -= item.harga;
            const p = ensureP(sender);
            if (item.kesan === 'rod') p.rod = { ...item.rod };
            if (item.kesan === 'umpan') p.umpan = { ...item.umpan };
            if (item.kesan === 'akuarium') p.akuarium = { ...item.akuarium, ikan: p.akuarium?.ikan || [] };
            if (item.kesan === 'bebas') { user.jail = { status: false, release_at: 0 }; }
            if (item.kesan === 'pas') { p.pas_palsu = (p.pas_palsu || 0) + 1; }
            savePancingDB(); await db.saveUser(user);
            return sock.sendMessage(jid, { text: `🛒 Berjaya beli *${item.nama}*.\n💸 Bayar: RM ${item.harga.toLocaleString('en-US')}\n👛 Baki: RM ${Number(user.wallet).toLocaleString('en-US')}` }, { quoted: m });
        }
        const senarai = BARANG.map(b => `${b.id}. ${b.nama} — RM ${(b.harga / 1e6).toFixed(0)} juta\n   _${b.ket}_`).join('\n');
        return sock.sendMessage(jid, { text: `🕶️ *PASARAN HARAM*\n━━━━━━━━━━━━━━━━━━━━\n${senarai}\n━━━━━━━━━━━━━━━━━━━━\nBeli: \`.pasaran_haram beli [nombor]\`` }, { quoted: m });
    },
};
