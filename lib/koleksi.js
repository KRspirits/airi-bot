import { CATALOG } from './fish.js';

// 🏆 KOLEKSI TERHAD: album & achievement hanya guna ikan paling mahal & paling susah.
// Setiap tier ambil 10 ikan termahal. Ikan biasa & rare tak masuk album.
const BILANGAN = 10;
const termahal = list => [...(list || [])].sort((a, b) => (b.harga || 0) - (a.harga || 0)).slice(0, BILANGAN);

export const KOLEKSI = {
    legend: termahal(CATALOG.legend),
    mitos: termahal(CATALOG.mitos),
    secret: termahal(CATALOG.secret),
    fossil: termahal(CATALOG.fossil),
};
