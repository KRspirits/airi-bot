import { CATALOG } from './fish.js';

// 📚 ALBUM: setiap tier ada album, ikut senarai penuh tier (susunan harga asal).
const ikutHarga = list => [...(list || [])].sort((a, b) => (a.harga || 0) - (b.harga || 0));
export const KOLEKSI = {
    biasa: ikutHarga(CATALOG.biasa),
    uncommon: ikutHarga(CATALOG.uncommon),
    epic: ikutHarga(CATALOG.epic),
    rare: ikutHarga(CATALOG.rare),
    legend: ikutHarga(CATALOG.legend),
    mitos: ikutHarga(CATALOG.mitos),
    secret: ikutHarga(CATALOG.secret),
    fossil: ikutHarga(CATALOG.fossil),
};

// 🏆 ACHIEVEMENT: 10 ikan termahal setiap tier hard (kekal untuk syarat achievement)
const termahal = list => [...(list || [])].sort((a, b) => (b.harga || 0) - (a.harga || 0)).slice(0, 10);
export const KOLEKSI_HARD = {
    legend: termahal(CATALOG.legend),
    mitos: termahal(CATALOG.mitos),
    secret: termahal(CATALOG.secret),
    fossil: termahal(CATALOG.fossil),
};
