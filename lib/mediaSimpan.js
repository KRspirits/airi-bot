import * as store from './store.js';

// 📸 MEDIA BOT. Rekod setiap gambar & video yang bot hantar, supaya boleh dipadam
// untuk semua pada tengah malam (Waktu Malaysia).
let senarai = [];
let dimuat = false;

async function muat() {
    if (dimuat) return;
    dimuat = true;
    try { senarai = JSON.parse((await store.get('media', 'senarai', null)) || '[]'); } catch { senarai = []; }
}
muat();

function simpan() {
    store.set('media', 'senarai', JSON.stringify(senarai.slice(-1000))).catch(() => {});
}

export function catatMedia(jid, key) {
    if (!key?.id) return;
    senarai.push({ jid, key, t: Date.now() });
    simpan();
}

/** Padam media yang direkod, sedikit demi sedikit (maks 200 sekali jalan, jeda 400ms antara setiap padam). */
export async function padamSemuaMedia(sock, had = 200) {
    const sasaran = senarai.slice(0, had);
    let bil = 0;
    for (const item of sasaran) {
        try { await sock.sendMessage(item.jid, { delete: item.key }); bil++; }
        catch (e) { console.error('[MEDIA] padam gagal:', e?.message || e); }
        await new Promise(r => setTimeout(r, 400));
    }
    senarai = senarai.slice(sasaran.length);
    simpan();
    console.log(`[MEDIA] ${bil} media dipadam, baki ${senarai.length}`);
    return bil;
}
