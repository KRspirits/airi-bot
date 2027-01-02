import { bacaRekod } from '../lib/rekod.js';

// 🏆 REKOD TERBAIK (top 1 seluruh bot): nama pemain + detail ikan.
export default {
    name: 'rekod',
    alias: ['ikan_terbaik'],
    category: 'memancing',
    execute: async ({ sock, m }) => {
        const jid = m.key.remoteJid;
        const r = await bacaRekod();
        if (!r) return sock.sendMessage(jid, { text: 'Belum ada rekod lagi. Jadi yang pertama tangkap ikan paling mahal!' }, { quoted: m });
        const tarikh = new Date(r.t).toLocaleDateString('ms-MY', { timeZone: 'Asia/Kuala_Lumpur', day: '2-digit', month: 'short', year: 'numeric' });
        return sock.sendMessage(jid, { text: `🏆 *REKOD TERTINGGI*\n━━━━━━━━━━━━━━━━━━━━\n👤 Pemain: *${r.pemain}*\n🐟 Ikan: *${r.nama}*\n⭐ Tier: ${String(r.rarity).toUpperCase()}\n💰 Harga: RM ${Number(r.harga).toLocaleString('en-US')}\n📅 Tarikh: ${tarikh}\n━━━━━━━━━━━━━━━━━━━━` }, { quoted: m });
    },
};
