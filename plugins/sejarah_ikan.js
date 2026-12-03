import { ensureP } from '../lib/fish.js';

// 📜 .history_ikan: 15 tangkapan terbaru + jumlah ikut kategori.
export default {
    name: 'history_ikan',
    alias: [],
    category: 'mancing',
    execute: async ({ sock, m }) => {
        const jid = m.key.remoteJid;
        const pData = ensureP(m.senderJid || m.key.participant || jid);
        const sejarah = pData.sejarah_ikan || [];
        if (!sejarah.length) return sock.sendMessage(jid, { text: '📜 Belum ada sejarah tangkapan. Mula mancing dulu!' }, { quoted: m });
        const jumlah = sejarah.reduce((t, i) => t + (i.harga || 0), 0);
        const kira = {};
        for (const i of sejarah) kira[i.rarity] = (kira[i.rarity] || 0) + 1;
        const ringkas = Object.entries(kira).map(([r, n]) => `${r}: ${n}`).join(' · ');
        const baris = sejarah.slice(-15).reverse().map(i => `• ${i.nama} (${i.rarity}) · RM ${Number(i.harga).toLocaleString('en-US')}`).join('\n');
        return sock.sendMessage(jid, { text: `📜 *SEJARAH IKAN*\n${sejarah.length} tangkapan · jumlah RM ${jumlah.toLocaleString('en-US')}\n${ringkas}\n\n${baris}` }, { quoted: m });
    },
};
