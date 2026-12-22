// 🎨 GAYA WHATSAPP (cyber). Satu gaya untuk semua teks bot: tajuk, pemisah, senarai, nota.
// Format WhatsApp: *tebal*, _italik_, ~coret~, ```monospace```. Tanpa kotak ASCII.
export const PEMISAH = '━━━━━━━━━━━━━━━━━━━━';
export const BULET = ['✨', '🔹', '🎯', '⚡', '💠'];

export function tajuk(teks, ikon = '⚡') {
    return `${ikon} *${String(teks).toUpperCase()}*\n${PEMISAH}`;
}

export function senarai(item, ikon = '▸') {
    return item.map(x => `${ikon} ${x}`).join('\n');
}

export function nota(teks) {
    return `_${teks}_`;
}

export function kod(teks) {
    return '```' + teks + '```';
}

export function blok(judul, baris, ikon) {
    return `${tajuk(judul, ikon)}\n${senarai(baris)}\n${PEMISAH}`;
}

// ✨ Ayat hidup: bertukar secara rawak supaya bot nampak aktif
const TAGLINE = [
    '🎣 Hari ni nak pancing apa? 🐟✨',
    '🐠 Ada ikan baharu dalam kedai, jom tengok! 🛒💎',
    '🃏 Kad baharu dah masuk, cuba nasib! 🎴🔥',
    '🔨 Lelongan malam ni boleh tukar nasib! 💰🌙',
    '🎁 Jangan lupa tuntut daily hari ni! 🌟📅',
    '🌊 Joran baharu dah ada, cuba lontar sekali! 🎣⚡',
];
export function tagline() {
    return TAGLINE[Math.floor(Math.random() * TAGLINE.length)];
}
