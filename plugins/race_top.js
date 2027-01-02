// 🏁 RACE TOP: 5 pemain dengan kemenangan race terbanyak (semua pemain dalam bot).
export default {
    name: 'race_top',
    alias: ['top_race'],
    category: 'kenderaan',
    execute: async ({ sock, m, db }) => {
        const jid = m.key.remoteJid;
        const semua = await db.getAllUsers();
        const senarai = (semua || [])
            .map(u => ({ nama: u.name || 'Pemain', menang: Number(u.stats?.race_win) || 0 }))
            .filter(x => x.menang > 0)
            .sort((a, b) => b.menang - a.menang)
            .slice(0, 5);
        if (!senarai.length) return sock.sendMessage(jid, { text: '🏁 Belum ada kemenangan race lagi. Jadi yang pertama!' }, { quoted: m });
        const baris = senarai.map((x, i) => `${i + 1}. ${x.nama} · ${x.menang} kemenangan`).join('\n');
        return sock.sendMessage(jid, { text: `🏁 *RACE TOP 5*\n━━━━━━━━━━━━━━━━━━━━\n${baris}\n━━━━━━━━━━━━━━━━━━━━` }, { quoted: m });
    },
};
