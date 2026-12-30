import { pemainGroup } from './groupusers.js';
import { recent } from './log.js';
import { askPlain } from './geminiAI.js';
import { networth, rm, pick, myt } from './util.js';

const clean = s => String(s || '').replace(/[*_`#"\n\r]+/g, ' ').replace(/\s+/g, ' ').trim();
// 💡 Tips tersirat untuk buletin harian (3 setiap malam, berputar supaya tak berulang)
const TIPS_BULETIN = ["Luck joran dan akuarium naikkan peluang ikan Legend dan Epic. Cuba tengok kad IC awak.", "Umpan boleh naikkan peluang ikan jarang, tapi ada had guna. Simpan untuk masa yang sesuai.", "Ikan Mythic dan Secret datang sekali-sekala. Kesabaran selalunya lebih penting daripada joran mahal.", "Album yang lengkap bagi ganjaran besar. Semak .album untuk tengok apa yang masih kurang.", "Task season berubah setiap bulan. Semak .musim sebelum season tamat supaya tak terlepas hadiah.", "Peguam boleh bebaskan dari lokap, tapi jangan terlalu bergantung padanya.", "Kerja harian lebih stabil daripada jenayah. Jenayah boleh terus kena lokap.", "Lelongan kadang-kadang ada barang gear. Gear yang menang boleh terus dipasang dengan .item guna.", "Ganjaran daily makin besar kalau streak tak putus. Jangan lupa tuntut setiap hari.", "Kad Pokémon ada jaminan. Lepas beberapa pek tanpa kad tinggi, peluang Epik atau Mythic akan naik.", "Jala tangkap banyak ikan sekaligus, tapi cooldownnya pendek. Semak .jala sebelum keluar.", "Akuarium simpan ikan dan beri Luck tambahan. Pastikan akuarium penuh sebelum tangkapan besar.", "Luck joran tinggi lebih berkesan bila tangkap ikan Secret dan Fosil.", "Amaran season datang 7, 3, dan 1 hari sebelum reset. Pasang peringatan supaya tak terlepas.", "Lokap ada had masa. Kalau tak sabar, tunggu bebas atau cari peguam.", "Ikan Fosil memang jarang. Simpan dalam akuarium supaya koleksi tak hilang.", "Achievement dibuka bila tugas kecil dibuat berkali-kali, bukan sekali je.", "Ikan Common masih berguna untuk modal kecil dan melengkapkan album.", "Season baru selalu bawa hadiah. Jangan simpan wang terlalu lama tanpa rancangan.", "Ikan Epic keluar lebih kerap dengan Luck tinggi. Jangan abaikan akuarium dan umpan."];
function pilihTips() {
    const hari = Math.floor(Date.now() / 86400e3);
    const mula = (hari * 3) % TIPS_BULETIN.length;
    return [0, 1, 2].map(k => TIPS_BULETIN[(mula + k) % TIPS_BULETIN.length]);
}
const QUOTES = ['Rezeki jangan ditolak, ikan mitos jangan dilepaskan.', 'Kalau dompet kosong, jangan risau, esok ada .daily!', 'Jaga duit, jaga kawan, jaga mulut.', 'Hari ni biasa-biasa, esok mungkin mitos!'];

/** Bina buletin harian daripada log kejadian. Pulangkan data untuk newsCard. */
export async function makeBulletin(db, group, sock) {
    const users = await pemainGroup(sock, group, await db.getAllUsers()), name = jid => users.find(u => u.id === jid)?.name || 'Seorang warga';
    const ev = await recent({ since: 24 * 3600e3, group });
    const crimes = ev.filter(e => e.type === 'crime'), jails = ev.filter(e => e.type === 'jail'), mitos = ev.filter(e => e.type === 'mitos');
    const tally = (list, key) => { const m = new Map(); for (const e of list) if (e[key]) m.set(e[key], (m.get(e[key]) || 0) + 1); return [...m.entries()].sort((a, b) => b[1] - a[1]); };
    const items = [], richest = [...users].sort((a, b) => networth(b) - networth(a))[0];
    if (richest) items.push(`${richest.name} kekal tokoh terkaya dengan aset ${rm(networth(richest))}.`);
    const topC = tally(crimes, 'actor')[0];
    if (topC) items.push(`${name(topC[0])} cuba ${topC[1]} jenayah hari ini (${crimes.filter(e => e.actor === topC[0] && e.ok).length} berjaya).`);
    const topV = tally(crimes, 'target')[0];
    if (topV) items.push(`${name(topV[0])} paling malang: jadi mangsa ${topV[1]} kali.`);
    if (jails.length) items.push(`${jails.length} kes masuk lokap. Antara yang kena: ${[...new Set(jails.map(e => name(e.actor)))].slice(0, 3).join(', ')}.`);
    for (const e of mitos.slice(0, 2)) items.push(`${name(e.actor)} berjaya menangkap ${String(e.nama).replace(/[\p{Extended_Pictographic}\u200d\ufe0f]/gu, '').trim()}! Seluruh laut gempar.`);
    if (!items.length) items.push('Hari yang tenang. Terlalu tenang. Airi mula curiga.');
    let headline = await askPlain(`Tulis SATU tajuk berita akhbar yang kelakar dan mesra (maksimum 12 patah perkataan, tanpa tanda petik). Guna 'saya' dan 'awak' sahaja, jangan guna 'aku' atau 'kau'. Berdasarkan fakta berikut:\n${items.join('\n')}`);
    headline = clean(headline).slice(0, 120);
    for (const t of pilihTips()) items.push(`💡 ${t}`);
    if (!headline || /RALAT|error|berehat sekejap/i.test(headline)) headline = topC ? `${name(topC[0])} rajai jalanan, polis garu kepala` : richest ? `${richest.name} sambung rajai senarai terkaya` : 'Sunyi sepi di Airi\'s Corner';
    const d = myt();
    return { date: `${d.d}/${d.mo}/${d.y}`, headline, items, quote: pick(QUOTES), voiceText: `Berita malam ni! ${headline}` };
}
