import { beritaPasaran } from '../plugins/pasaran.js';
import { aiFishArt } from './aiart.js';
import { line } from './airi_lines.js';
import { panelCard } from './cards.js';
import { sendCard } from './render.js';
import { renderCatchCard } from './card.js';
import { speak } from './voice.js';
import { config } from '../config.js';
import { logEvent } from './log.js';
import { CATALOG, ensureP, savePancingDB } from './fish.js';
import { pick } from './util.js';

// Makhluk mitos muncul secara rawak: siapa taip .tangkap KOD dulu, dia dapat.
const active = new Map(); // jid -> { code, fish, expires, timer }
const ALPHA = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
const makeCode = () => Array.from({ length: 4 }, () => ALPHA[Math.floor(Math.random() * ALPHA.length)]).join('');

export const isActive = jid => !!active.get(jid) && Date.now() < active.get(jid).expires;

// Syarat tangkap ikut tier: Legend perlu 3 tangkapan, Secret perlu 5 tangkapan.
// Kod bertukar setiap kali dihentam, dan pemain yang sama tak boleh hentam dua kali berturut-turut.
// Legend & Secret: SATU pemain sahaja boleh tangkap (yang mula dulu jadi pemilik, orang lain tak boleh ganggu).
// Kod bertukar setiap hentaman, jeda minimum antara hentaman, dan kesilapan kod reset semua progres.
const TIER_CFG = {
    mitos: { need: 1, masa: 60_000, gap: 0, solo: false, label: 'MITOS' },
    legend: { need: 3, masa: 90_000, gap: 0, solo: false, label: 'LEGEND' },   // 3 pemain berbeza, setiap seorang taip sekali
    secret: { need: 3, masa: 120_000, gap: 6_000, solo: true, label: 'SECRET' }, // 1 pemain, taip 3 kali (dengan jeda)
};
export async function trigger(sock, jid, tier = 'mitos') {
    if (isActive(jid)) return false;
    const cfg = TIER_CFG[tier] || TIER_CFG.mitos, list = CATALOG[tier] || CATALOG.mitos;
    const fish = pick(list), code = makeCode(), expires = Date.now() + cfg.masa;
    const timer = setTimeout(async () => {
        if (active.get(jid)?.code === undefined) return;
        if (Date.now() < (active.get(jid)?.expires || 0)) return;
        active.delete(jid);
        await sock.sendMessage(jid, { text: `Alamak, makhluk ${cfg.label} tu dah lesap dalam laut. Tak sempat ditangkap. Sabar, nanti muncul lagi!` }).catch(() => {});
    }, cfg.masa);
    timer.unref?.();
    active.set(jid, { code, fish, expires, timer, tier, need: cfg.need, gap: cfg.gap, solo: cfg.solo, hits: 0, last: null, hitters: new Set(), owner: null, lastHitAt: 0 });
    const perlu = cfg.solo ? `Hanya SATU pemain boleh tangkap. Perlu ${cfg.need} hentaman, kod bertukar setiap kali, jeda ${cfg.gap / 1000} saat. Salah kod = progres reset.` : cfg.need > 1 ? `Perlu ${cfg.need} pemain berbeza, setiap pemain taip sekali je.` : 'Siapa taip dulu, dia yang dapat!';
    await sendCard(sock, jid, null, 'panelCard', {
        kicker: `AMARAN ${cfg.label}`, title: tier === 'mitos' ? 'Makhluk mitos muncul di laut!' : `Makhluk ${cfg.label} muncul di laut!`, big: code, bigLabel: `TAIP  .tangkap KOD  (ADA ${Math.round(cfg.masa / 1000)} SAAT)`,
        lines: [perlu, 'Spesies: ??? (rahsia sampai ditangkap)'], accent: tier === 'secret' ? '#a855f7' : tier === 'legend' ? '#facc15' : '#fbbf24', footerText: 'Cepat, cepat, cepat!'
    }, `🌊 *MAKHLUK ${cfg.label} MUNCUL!* Taip \`.tangkap ${code}\` sekarang!`);
    if (config.voice) speak(sock, jid, 'mythic').catch(() => {});
    return true;
}

export async function claim({ sock, m, user, db, code }) {
    const jid = m.key.remoteJid, sender = m.senderJid || m.key.participant || jid, a = active.get(jid);
    if (!a || Date.now() > a.expires) return sock.sendMessage(jid, { text: 'Tak ada makhluk mitos buat masa ni. Nanti saya bagitahu kalau dia muncul.' }, { quoted: m });
    const kodSah = String(code || '').toUpperCase() === a.code;
    if (a.solo && a.owner && a.owner !== sender) return sock.sendMessage(jid, { text: `🔒 Makhluk ${a.tier.toUpperCase()} ni sedang dikunci oleh pemain lain. Tunggu dia habis dulu!` }, { quoted: m });
    if (a.solo && a.hits > 0 && Date.now() - a.lastHitAt < a.gap) return sock.sendMessage(jid, { react: { text: '⏳', key: m.key } });
    if (!kodSah) {
        if (a.solo && a.owner === sender && a.hits > 0) {
            a.hits = 0; a.owner = null; a.code = makeCode();
            return sock.sendMessage(jid, { text: `❌ Kod salah! Makhluk bertukar dan progres awak reset. Kod baru: *.tangkap ${a.code}*` }, { quoted: m });
        }
        return sock.sendMessage(jid, { react: { text: '❌', key: m.key } });
    }
    if (a.solo) { if (!a.owner) a.owner = sender; a.lastHitAt = Date.now(); }
    else if (a.hitters.has(sender)) return sock.sendMessage(jid, { text: `⏳ ${user.name || 'Awak'}, awak dah hentam makhluk ni. Bagi peluang kat orang lain!` }, { quoted: m });
    a.hits += 1; a.last = sender; a.hitters.add(sender);
    if (a.hits < a.need) {
        a.code = makeCode(); a.expires = Math.max(a.expires, Date.now() + 30_000);
        return sock.sendMessage(jid, { text: `💥 ${user.name || 'Seseorang'} hentam makhluk! Tinggal ${a.need - a.hits} lagi. Kod baru: *.tangkap ${a.code}*` }, { quoted: m });
    }
    clearTimeout(a.timer); active.delete(jid);
    const fish = { ...a.fish, rarity: a.tier }, p = ensureP(sender);
    p.tong_ikan.push(fish); p.dex[fish.nama] = true; savePancingDB();
    await logEvent({ type: 'mitos', actor: sender, nama: fish.nama, group: jid });
    const img = (await aiFishArt(fish.nama)) || renderCatchCard({ nama: fish.nama, rarity: 'mitos', harga: fish.harga, buff: fish.buff, owner: user.name });
    sock.sendMessage(jid, { text: `🎉 ${user.name || 'Seseorang'} dapat ikan mitos *${fish.nama}*!` }).catch(() => {});
    beritaPasaran('btc', 0.02);
    return sock.sendMessage(jid, {
        image: img, mentions: [sender],
        caption: `🚨🚨 *BERITA UTAMA!* @${sender.split('@')[0]} paling pantas dan berjaya tangkap *${fish.nama}*! 🚨🚨\n\nIkan masuk ke \`.ikan\` awak.`
    }, { quoted: m });
}
