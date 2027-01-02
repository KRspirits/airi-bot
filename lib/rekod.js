import * as store from './store.js';

// 🏆 REKOD GLOBAL: satu tangkapan paling mahal seluruh bot (top 1), dengan nama pemain & detail ikan.
export async function cekRekod(ikan, namaPemain, rarity) {
    const harga = Number(ikan?.harga) || 0;
    if (!ikan?.nama || harga <= 0) return false;
    const semasa = await store.get('rekod', 'top1', null);
    if (semasa && Number(semasa.harga) >= harga) return false;
    await store.set('rekod', 'top1', { nama: ikan.nama, harga, rarity: rarity || '-', pemain: namaPemain || 'Seseorang', t: Date.now() });
    return true;
}

export async function bacaRekod() {
    return store.get('rekod', 'top1', null);
}
