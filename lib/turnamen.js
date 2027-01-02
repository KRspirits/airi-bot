import * as store from './store.js';

// 🎣 TURNAMEN MANCING. Airi umum turnamen rawak. Skor = jumlah harga ikan yang ditangkap semasa turnamen.
const TEMPOH = 2 * 60 * 60 * 1000;   // 2 jam
const HADIAH = 100_000_000;          // RM100 juta untuk juara

export async function aktifTurnamen() {
    const t = await store.get('turnamen', 'aktif', null);
    if (!t) return null;
    if (Date.now() > t.tamat) return null;
    return t;
}

export async function catatSkor(jid, nama, harga) {
    const t = await aktifTurnamen();
    if (!t || t.jenis !== 'mancing') return;
    const skor = t.skor || {};
    // Anti-spam: hanya tangkapan TERBAIK setiap pemain dikira (bukan jumlah)
    const semasa = skor[jid] || { nama, skor: 0 };
    semasa.nama = nama; semasa.skor = Math.max(semasa.skor, Number(harga) || 0);
    skor[jid] = semasa; t.skor = skor;
    await store.set('turnamen', 'aktif', t);
}

export async function mulaTurnamen(sock, groups, jenis = 'mancing') {
    const kini = Date.now();
    const t = { mula: kini, tamat: kini + TEMPOH, hadiah: HADIAH, skor: {}, jenis };
    await store.set('turnamen', 'aktif', t);
    const tarikh = new Date(kini).toLocaleString('ms-MY', { timeZone: 'Asia/Kuala_Lumpur', day: '2-digit', month: 'short', hour: '2-digit', minute: '2-digit' });
    const tajuk = jenis === 'race' ? '🏁 *TURNAMEN RACE DIBUKA!*' : '🎣 *TURNAMEN MANCING DIBUKA!*';
    const syarat = jenis === 'race' ? '📊 Skor = jumlah kemenangan race awak. Setiap kemenangan dikira 1 mata.\n━━━━━━━━━━━━━━━━━━━━\nTaip `.lumba` sekarang!' : '📊 Skor = tangkapan paling mahal awak (satu sahaja dikira, spam tak membantu).\n━━━━━━━━━━━━━━━━━━━━\nTaip `.mancing` sekarang!';
    for (const g of groups) await sock.sendMessage(g, { text: `${tajuk}\n━━━━━━━━━━━━━━━━━━━━\n🗓️ Mula: ${tarikh}\n⏱️ Tempoh: 2 jam\n🏆 Hadiah juara: RM 100 juta\n${syarat}` }).catch(() => {});
}

export async function tamatTurnamen(sock, groups, db) {
    const t = await store.get('turnamen', 'aktif', null);
    if (!t) return;
    const senarai = Object.entries(t.skor || {}).sort((a, b) => b[1].skor - a[1].skor);
    await store.del('turnamen', 'aktif');
    if (!senarai.length) {
        for (const g of groups) await sock.sendMessage(g, { text: '🎣 Turnamen mancing tamat. Tiada peserta hari ni.' }).catch(() => {});
        return;
    }
    const [jid, juara] = senarai[0];
    const pemenang = await db.getUser(jid);
    if (pemenang) { pemenang.wallet = (Number(pemenang.wallet) || 0) + HADIAH; await db.saveUser(pemenang); }
    const baris = senarai.slice(0, 3).map((x, i) => `${i + 1}. ${x[1].nama} · RM ${x[1].skor.toLocaleString('en-US')}`).join('\n');
    for (const g of groups) await sock.sendMessage(g, { text: `🏆 *TURNAMEN MANCING TAMAT!*\n━━━━━━━━━━━━━━━━━━━━\n${baris}\n━━━━━━━━━━━━━━━━━━━━\n🎉 Juara: *${juara.nama}* dapat RM 100 juta!` }).catch(() => {});
}

// 🏁 Turnamen race: setiap kemenangan race = 1 mata.
export async function catatSkorRace(jid, nama) {
    const t = await aktifTurnamen();
    if (!t || t.jenis !== 'race') return;
    const skor = t.skor || {};
    const semasa = skor[jid] || { nama, skor: 0 };
    semasa.nama = nama; semasa.skor += 1; skor[jid] = semasa; t.skor = skor;
    await store.set('turnamen', 'aktif', t);
}
