import { ensureP } from '../lib/fish.js';

// 🏆 REKOD TERBAIK: 5 ikan paling mahal dalam tong pemain.
export default {
    name: 'rekod',
    alias: ['ikan_terbaik'],
    category: 'memancing',
    execute: async ({ sock, m }) => {
        const jid = m.key.remoteJid;
        const sender = m.senderJid || m.key.participant || jid;
        const p = ensureP(sender);
        const senarai = [...(p.tong_ikan || [])].sort((a, b) => (Number(b.harga) || 0) - (Number(a.harga) || 0)).slice(0, 5);
        if (!senarai.length) return sock.sendMessage(jid, { text: 'Belum ada ikan dalam tong. Taip `.mancing` untuk mula.' }, { quoted: m });
        const baris = senarai.map((f, i) => `${i + 1}. ${f.nama} (${f.rarity || '-'}) · RM ${(Number(f.harga) || 0).toLocaleString('en-US')}`).join('\n');
        return sock.sendMessage(jid, { text: `🏆 *REKOD TERBAIK*\n━━━━━━━━━━━━━━━━━━━━\n${baris}` }, { quoted: m });
    },
};
