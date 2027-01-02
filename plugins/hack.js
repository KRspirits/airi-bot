import { buffKenderaan } from '../lib/kenderaanbuff.js';
import { sendCard } from '../lib/render.js';

// 💻 HACK BANK PLAYER. Perlu 1 Kit Hack (black market, 12 malam-7 pagi). Kuiz dulu, jawab dalam 60 saat.
const SOALAN = [
    { q: 'Kunci bank biasanya ada berapa digit?', a: ['4 digit', '6 digit', '8 digit'], betul: 1 },
    { q: 'Apa yang patut dielak bila simpan kata laluan?', a: ['Tarikh lahir', 'Gabungan huruf & nombor', 'Kata laluan yang panjang'], betul: 0 },
    { q: 'Sistem keselamatan bank jarang menggunakan apa?', a: ['OTP', 'Pengesahan dua langkah', 'Kata laluan dikongsi'], betul: 2 },
    { q: 'Apa bahaya pautan yang minta kata laluan?', a: ['Boleh jadi penipuan', 'Pautan rasmi', 'Tiada bahaya'], betul: 0 },
    { q: 'Pilih corak yang paling selamat:', a: ['1234', 'qW9#zL2!', 'password'], betul: 1 },
];
const pending = new Map();
const rawak = n => Math.floor(Math.random() * n);

export default {
    name: 'hack_dalaman',
    alias: [],
    category: 'jenayah',
    execute: async ({ sock, m, user, db }) => {
        const jid = m.key.remoteJid;
        const sender = m.senderJid || m.key.participant || jid;
        const target = (m.message?.extendedTextMessage?.contextInfo?.mentionedJid || [])[0];
        if (!target) return sock.sendMessage(jid, { text: '💻 Guna: `.hack @pemain` (tag pemain yang nak dihack).' }, { quoted: m });
        if (target === sender) return sock.sendMessage(jid, { text: '❌ Tak boleh hack diri sendiri.' }, { quoted: m });
        if (!(user.kit_hack > 0)) return sock.sendMessage(jid, { text: '💻 Awak perlukan *Kit Hack* dari black market (dibuka 12 malam-7 pagi). Taip `.bm_baru`.' }, { quoted: m });
        if (user.jail?.status && (user.jail.release_at || 0) > Date.now()) return sock.sendMessage(jid, { text: '⛓️ Awak dalam lokap.' }, { quoted: m });
        const sasaran = await db.getUser(target);
        if (!sasaran || !(sasaran.bank > 0)) return sock.sendMessage(jid, { text: '❌ Sasaran tak ada duit dalam bank.' }, { quoted: m });
        user.kit_hack -= 1; await db.saveUser(user);
        const s = SOALAN[rawak(SOALAN.length)];
        pending.set(sender, { target, betul: s.betul, masa: Date.now() + 60_000 });
        const pilihan = s.a.map((x, i) => `${'ABC'[i]}) ${x}`);
        await sendCard(sock, jid, m, 'panelCard', {
            kicker: 'HACK · KUIZ KESELAMATAN', title: `Sasaran: ${sasaran.name || 'Pemain'}`, accent: '#22d3ee',
            big: '60s', bigLabel: 'MASA UNTUK JAWAB', lines: [s.q, ...pilihan], footerText: 'Taip .jawab A / B / C'
        }, `💻 *HACK KUIZ*\n${s.q}\n${pilihan.join('\n')}\n\nTaip \`.jawab A\` / B / C dalam 60 saat.`);
        return undefined;
    },
};

export const jawabHack = {
    name: 'jawab_dalaman',
    alias: [],
    category: 'jenayah',
    execute: async ({ sock, m, user, db, args }) => {
        const jid = m.key.remoteJid;
        const sender = m.senderJid || m.key.participant || jid;
        const p = pending.get(sender);
        if (!p) return sock.sendMessage(jid, { text: 'Tiada kuiz hack aktif.' }, { quoted: m });
        pending.delete(sender);
        if (Date.now() > p.masa) return sock.sendMessage(jid, { text: '⌛ Masa habis! Kit hack dah hangus.' }, { quoted: m });
        const pilih = 'ABC'.indexOf(String(args[0] || '').toUpperCase());
        const buff = buffKenderaan(user);
        const sasaran = await db.getUser(p.target);
        if (pilih !== p.betul) {
            if (user.pelindung > 0) { user.pelindung -= 1; await db.saveUser(user); return sock.sendMessage(jid, { text: '🛡️ Jawapan salah, tapi Pelindung Lokap selamatkan awak.' }, { quoted: m }); }
            const denda = Math.floor((Number(user.wallet) || 0) * 0.10);
            user.wallet = Math.max(0, (Number(user.wallet) || 0) - denda);
            user.jail = { status: true, release_at: Date.now() + 45 * 60 * 1000 };
            await db.saveUser(user);
            return sock.sendMessage(jid, { text: `🚨 *KANTOI!* Jawapan salah. Lokap 45 minit, denda RM ${denda.toLocaleString('en-US')}.` }, { quoted: m });
        }
        const risikoTangkap = Math.max(0, 0.15 + (buff.jenayah || 0));
        if (Math.random() < risikoTangkap) {
            user.jail = { status: true, release_at: Date.now() + 45 * 60 * 1000 };
            await db.saveUser(user);
            return sock.sendMessage(jid, { text: '🚨 Hack berjaya, tapi sistem mengesan awak! Lokap 45 minit.' }, { quoted: m });
        }
        const curian = Math.min(Math.floor((Number(sasaran.bank) || 0) * 0.05 * (1 + (buff.hack || 0))), 50_000_000);
        sasaran.bank = (Number(sasaran.bank) || 0) - curian;
        user.wallet = (Number(user.wallet) || 0) + curian;
        await db.saveUser(sasaran); await db.saveUser(user);
        return sock.sendMessage(jid, { text: `💻 *HACK BERJAYA!*\n💰 Curi RM ${curian.toLocaleString('en-US')} dari bank ${sasaran.name || 'sasaran'}.` }, { quoted: m });
    },
};
