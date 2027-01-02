import harams from './haram.js';
import risikoPlugin from './risiko.js';
import hackPlugin from './hack.js';
import { jawabHack } from './hack.js';

// 🕶️ KERJA HARAM: satu pintu untuk semua kerja haram.
// .kerja_haram curi | seludup | rompak | risiko | hack @pemain | jawab A
export default {
    name: 'kerja_haram',
    alias: [],
    category: 'haram',
    execute: async (ctx) => {
        const [sub, ...rest] = ctx.args || [];
        const k = String(sub || '').toLowerCase();
        if (['curi', 'seludup', 'rompak'].includes(k)) return harams.execute({ ...ctx, args: [k] });
        if (k === 'risiko') return risikoPlugin.execute({ ...ctx, args: rest });
        if (k === 'hack') return hackPlugin.execute({ ...ctx, args: rest });
        if (k === 'jawab') return jawabHack.execute({ ...ctx, args: rest });
        return ctx.sock.sendMessage(ctx.m.key.remoteJid, { text: `🕶️ *KERJA HARAM*\n━━━━━━━━━━━━━━━━━━━━\n• \`.kerja_haram curi\` — Curi Kedai\n• \`.kerja_haram seludup\` — Seludup Barang\n• \`.kerja_haram rompak\` — Rompak Bank Kecil\n• \`.kerja_haram risiko\` — Kerja berisiko\n• \`.kerja_haram hack @pemain\` — Godam bank (perlu Kit Hack)\n• \`.kerja_haram jawab A\` — Jawab kuiz hack\n━━━━━━━━━━━━━━━━━━━━\nBarang hasil: \`.blackmarket\` (12 malam - 7 pagi) · Jual: \`.blackmarket jual\`` }, { quoted: ctx.m });
    },
};
