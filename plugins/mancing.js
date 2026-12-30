import { luckBreakdown } from '../lib/luck.js';
import { catatSejarah } from '../lib/sejarahikan.js';
import { renderAkuarium } from '../lib/akuariumcard.js';
import { KEDAI, KEDAI_LV } from '../lib/kedaidata.js';
import { renderKedai } from '../lib/kedaicard.js';
import { levelOf } from '../lib/level.js';
import { penggandaMancing, penggandaJala } from '../lib/magnetbuff.js';
import { beriXp } from '../lib/xp.js';
import { renderJalaPages } from '../lib/jalacard.js';
import fs from 'fs';
import path from 'path';
import { renderCatchCard } from '../lib/card.js';
import * as store from '../lib/store.js';
import { activeEvent } from '../lib/state.js';
import { logEvent } from '../lib/log.js';

// Data pancing kini melalui store (MongoDB bila aktif) supaya KEKAL selepas Render restart.
// Disimpan sebagai rentetan JSON (kunci JID mengandungi titik; rentetan lebih selamat untuk Mongo).
const legacyPath = path.resolve('./database_pancing.json');
export let pancingDB = {};
let pancingSiapDibaca = false; // hanya true bila data berjaya dibaca (elak tulis ganti data sebenar dengan data kosong)
try {
    const raw = await store.get('pancing', 'db', null);
    if (raw) pancingDB = JSON.parse(raw);
    else if (fs.existsSync(legacyPath)) pancingDB = JSON.parse(fs.readFileSync(legacyPath, 'utf8')); // migrasi data lama
    pancingSiapDibaca = true;
} catch (err) {
    console.error('[PANCING] Gagal membaca data. Simpanan dihentikan supaya data sedia ada tak ditulis ganti:', err.message);
    pancingDB = {};
}
let saveTimer = null;
export function savePancingDB() {
    if (!pancingSiapDibaca) { console.warn('[PANCING] simpanan dibatalkan: data belum berjaya dibaca'); return; }
    clearTimeout(saveTimer);
    saveTimer = setTimeout(() => store.set('pancing', 'db', JSON.stringify(pancingDB)).catch(e => console.error('[PANCING SAVE]', e.message)), 1500);
    saveTimer.unref?.();
}

const cdMancing = new Map();

// --- KATALOG KEDAI PANCING & JALA (HARGA KAYANGAN & NERF BUFF) ---


const SAMPAH = [
    { nama: 'Plastik Maggi Kari 🍜', harga: 5, buff: 'Tiada' }, { nama: 'Tin Milo Kemek 🥫', harga: 7, buff: 'Tiada' },
    { nama: 'Ranting Kayu Reput 🪵', harga: 9, buff: 'Tiada' }, { nama: 'Selipar Jepun Putus 🩴', harga: 11, buff: 'Tiada' },
    { nama: 'Tayar Motor Botak 🛞', harga: 14, buff: 'Tiada' }, { nama: 'Tin Kopi Terbuang 🥫', harga: 16, buff: 'Tiada' },
    { nama: 'Kasut Bola Koyak 👟', harga: 18, buff: 'Tiada' }, { nama: 'Beg Plastik Lusuh 🛍️', harga: 20, buff: 'Tiada' },
];

const IKAN_BIASA = [
    { nama: 'Ikan Bilis 🐟', harga: 1000, buff: 'Tiada' }, { nama: 'Ikan Tamban 🐟', harga: 2000, buff: 'Tiada' },
    { nama: 'Siput Sedut 🐚', harga: 3000, buff: 'Tiada' }, { nama: 'Ikan Siakap 🐟', harga: 4000, buff: 'Tiada' },
    { nama: 'Ikan Kerapu 🐟', harga: 5000, buff: 'Tiada' }, { nama: 'Ikan Tamban Sisik 🐟', harga: 6000, buff: 'Tiada' },
    { nama: 'Ikan Siakap Putih 🐟', harga: 7000, buff: 'Tiada' }, { nama: 'Ikan Kembung 🐟', harga: 8000, buff: 'Tiada' },
    { nama: 'Ikan Selar Kuning 🐟', harga: 9000, buff: 'Tiada' }, { nama: 'Ikan Keli 🐟', harga: 10000, buff: 'Tiada' },
    { nama: 'Ikan Gelama 🐟', harga: 11000, buff: 'Tiada' }, { nama: 'Ikan Kerapu Hitam 🐟', harga: 12000, buff: 'Tiada' },
    { nama: 'Ikan Merah Sumbo 🐟', harga: 13000, buff: 'Tiada' }, { nama: 'Ikan Kerapu Gelama 🐟', harga: 14000, buff: 'Tiada' },
    { nama: 'Ikan Baung 🐟', harga: 15000, buff: 'Tiada' }, { nama: 'Ikan Cencaru 🐟', harga: 16000, buff: 'Tiada' },
    { nama: 'Ikan Kerisi 🐟', harga: 17000, buff: 'Tiada' }, { nama: 'Sotong Katak 🦑', harga: 18000, buff: 'Tiada' },
    { nama: 'Ikan Kedera 🐟', harga: 19000, buff: 'Tiada' }, { nama: 'Ikan Merah 🐟', harga: 20000, buff: 'Tiada' },
    { nama: 'Ketam Bakau 🦀', harga: 21000, buff: 'Tiada' }, { nama: 'Ikan Pari 🐡', harga: 22000, buff: 'Tiada' },
    { nama: 'Ikan Kerapu Harimau 🐟', harga: 23000, buff: 'Tiada' }, { nama: 'Ikan Belanak 🐟', harga: 24000, buff: 'Tiada' },
    { nama: 'Ikan Siakap Batu 🐟', harga: 25000, buff: 'Tiada' }, { nama: 'Ikan Gelama Papan 🐟', harga: 26000, buff: 'Tiada' },
    { nama: 'Ikan Merah Pucat 🐟', harga: 27000, buff: 'Tiada' }, { nama: 'Ikan Haruan 🐟', harga: 28000, buff: 'Tiada' },
    { nama: 'Ikan Mabong 🐟', harga: 29000, buff: 'Tiada' }, { nama: 'Ikan Patin 🐟', harga: 30000, buff: 'Tiada' },
    { nama: 'Ikan Aya / Tongkol 🐟', harga: 31000, buff: 'Tiada' }, { nama: 'Ikan Bawal Putih 🐟', harga: 32000, buff: 'Tiada' },
    { nama: 'Ikan Tongkol Hitam 🐟', harga: 33000, buff: 'Tiada' }, { nama: 'Ikan Bawal 🐟', harga: 34000, buff: 'Tiada' },
    { nama: 'Ikan Bawal Tambak 🐟', harga: 35000, buff: 'Tiada' }, { nama: 'Ikan Belanak Putih 🐟', harga: 36000, buff: 'Tiada' },
    { nama: 'Ikan Tilapia Hitam 🐟', harga: 37000, buff: 'Tiada' }, { nama: 'Ikan Tenggiri 🐟', harga: 38000, buff: 'Tiada' },
    { nama: 'Ikan Tilapia 🐟', harga: 39000, buff: 'Tiada' }, { nama: 'Ketam Nipah 🦀', harga: 40000, buff: 'Tiada' },
    { nama: 'Ikan Kerapu Sunoh 🐟', harga: 41000, buff: 'Tiada' }, { nama: 'Ikan Kerapu Bara 🐟', harga: 42000, buff: 'Tiada' },
    { nama: 'Ikan Toman Bunga 🐟', harga: 43000, buff: 'Tiada' }, { nama: 'Ikan Bujuk 🐟', harga: 44000, buff: 'Tiada' },
    { nama: 'Ikan Kerapu Merah 🐟', harga: 45000, buff: 'Tiada' }, { nama: 'Ikan Jenahak 🐟', harga: 46000, buff: 'Tiada' },
    { nama: 'Ikan Toman 🐟', harga: 47000, buff: 'Tiada' }, { nama: 'Ikan Alu-Alu 🐟', harga: 48000, buff: 'Tiada' },
    { nama: 'Ikan Todak 🐟', harga: 49000, buff: 'Tiada' }, { nama: 'Ikan Pari Ketuka 🐡', harga: 50000, buff: 'Tiada' },
];

const IKAN_RARE = [
    { nama: 'Ikan Tembakul Ratu 🐡', harga: 100000, buff: 'Tiada' }, { nama: 'Gerutu Emas 🐟', harga: 118000, buff: 'Tiada' },
    { nama: 'Ikan Duri Bisa 🐡', harga: 137000, buff: 'Tiada' }, { nama: 'Ikan Buntal Beracun 🐡', harga: 155000, buff: 'Tiada' },
    { nama: 'Ikan Kelah Gergasi 🐟', harga: 173000, buff: 'Tiada' }, { nama: 'Ikan Sebelah Mata 👁️', harga: 192000, buff: 'Tiada' },
    { nama: 'Pari Hantu 🦇', harga: 210000, buff: 'Tiada' }, { nama: 'Ikan Sumpit 💦', harga: 229000, buff: 'Tiada' },
    { nama: 'Ketam Batu Berlumut 🦀', harga: 247000, buff: 'Tiada' }, { nama: 'Kerapu Harimau 🐠', harga: 265000, buff: 'Tiada' },
    { nama: 'Lobster Biru 🦞', harga: 284000, buff: '+2% Lulus Jenayah' }, { nama: 'Ikan Kaloi Gergasi 🐠', harga: 302000, buff: 'Tiada' },
    { nama: 'Kerapu Harimau 🐅', harga: 320000, buff: 'Tiada' }, { nama: 'Tenggiri Biru 🐟', harga: 339000, buff: 'Tiada' },
    { nama: 'Pari Bunga Lotus 🐡', harga: 357000, buff: 'Tiada' }, { nama: 'Udang Galah Raja 🦐', harga: 376000, buff: 'Tiada' },
    { nama: 'Ikan Layaran 🗡️', harga: 394000, buff: 'Tiada' }, { nama: 'Kerapu Bara 🌋', harga: 412000, buff: 'Tiada' },
    { nama: 'Belut Elektrik Hitam ⚡', harga: 431000, buff: 'Tiada' }, { nama: 'Ikan Pedang 🗡️', harga: 449000, buff: 'Tiada' },
    { nama: 'Pari Bintang ✨', harga: 467000, buff: 'Tiada' }, { nama: 'Sotong Naga 🦑', harga: 486000, buff: 'Tiada' },
    { nama: 'Ketam Raja Alaska 🦀', harga: 504000, buff: 'Tiada' }, { nama: 'Barakuda Ganas 🦈', harga: 522000, buff: 'Tiada' },
    { nama: 'Ikan Terbang Berkaca 🪽', harga: 541000, buff: 'Tiada' }, { nama: 'Pari Karang Berdarah 🦇', harga: 559000, buff: '+5% Lulus Jenayah' },
    { nama: 'Kerapu Naga 🐉', harga: 578000, buff: '+RM1,000 Gaji' }, { nama: 'Sotong Kurita Gergasi 🐙', harga: 596000, buff: '+RM1,000 Gaji Kerja' },
    { nama: 'Ikan Gergaji 🪚', harga: 614000, buff: '+RM1,500 Gaji' }, { nama: 'Ikan Tapah Raksasa 🐟', harga: 633000, buff: '+3% Lulus Jenayah' },
    { nama: 'Ikan Empurau 👑', harga: 651000, buff: '+RM2,500 Gaji Kerja' }, { nama: 'Sotong Vampir 🦑', harga: 669000, buff: '+4% Lulus Jenayah' },
    { nama: 'Kelah Merah 🐟', harga: 688000, buff: '+RM1,500 Gaji' }, { nama: 'Kuda Laut Mahkota 👑', harga: 706000, buff: '+RM2,000 Gaji' },
    { nama: 'Kura-Kura Emas 🐢', harga: 724000, buff: '-5% Peluang Kantoi' }, { nama: 'Terumbu Karang Hidup 🪸', harga: 743000, buff: '+RM3,000 Gaji' },
    { nama: 'Ikan Kaloi Raja 🐟', harga: 761000, buff: 'Tiada' }, { nama: 'Ikan Empurau Biru 🐟', harga: 780000, buff: 'Tiada' },
    { nama: 'Kerapu Mutiara 🐠', harga: 798000, buff: 'Tiada' }, { nama: 'Ketam Karang Emas 🦀', harga: 816000, buff: 'Tiada' },
    { nama: 'Sotong Naga Bulan 🦑', harga: 835000, buff: 'Tiada' }, { nama: 'Pari Halimunan 🐡', harga: 853000, buff: 'Tiada' },
    { nama: 'Belut Api 🐍', harga: 871000, buff: 'Tiada' }, { nama: 'Kuda Laut Pelangi 🐴', harga: 890000, buff: 'Tiada' },
    { nama: 'Ikan Lumba Biru 🐬', harga: 908000, buff: 'Tiada' }, { nama: 'Penyu Karang Raja 🐢', harga: 927000, buff: 'Tiada' },
    { nama: 'Ikan Bunga Api 🐠', harga: 945000, buff: 'Tiada' }, { nama: 'Siakap Gergasi 🐟', harga: 963000, buff: 'Tiada' },
    { nama: 'Ikan Pari Kristal Biru', harga: 982000, buff: 'Tiada' }, { nama: 'Jerung Bayang Samudera', harga: 1000000, buff: 'Tiada' },
];

const IKAN_MITOS = [
    { nama: 'Penyu Purba Mata Ruby 🐢', harga: 1000000, buff: 'Tiada' }, { nama: 'Penyu Gergasi Purba 🐢', harga: 1184000, buff: '-10% Peluang Kantoi' },
    { nama: 'Jerung Putih Besar 🦈', harga: 1367000, buff: '+15% Lulus Jenayah' }, { nama: 'Duyung Sesat 🧜‍♀️', harga: 1551000, buff: '+RM20,000 Gaji Kerja' },
    { nama: 'Tapak Sulaiman Magma 🌋', harga: 1735000, buff: '+18% Lulus Jenayah' }, { nama: 'Megalodon Purba 🦖', harga: 1918000, buff: '+30% Lulus Jenayah' },
    { nama: 'Jerung Megamulut 🦈', harga: 2102000, buff: '+RM25,000 Gaji Kerja' }, { nama: 'Jerung Tukul Besi 🦈', harga: 2286000, buff: '+22% Lulus Jenayah' },
    { nama: 'Ikan Emas Lagenda 🐠', harga: 2469000, buff: '+20% Lulus Jenayah & Curi' }, { nama: 'Ular Laut Obsidian 🐍', harga: 2653000, buff: '+RM28,000 Gaji' },
    { nama: 'Naga Laut Bersisik Emas 🐉', harga: 2837000, buff: 'Tiada' }, { nama: 'Ikan Paus Biru 🐋', harga: 3020000, buff: '+18% Lulus Jenayah' },
    { nama: 'Ikan Purba Coelacanth 🐟', harga: 3204000, buff: '+25% Lulus Jenayah' }, { nama: 'Pari Manta Nilam 🦇', harga: 3388000, buff: '+35% Lulus Jenayah' },
    { nama: 'Kraken Emas 🦑', harga: 3571000, buff: '+25% Lulus Jenayah' }, { nama: 'Naga Laut Raksasa 🐉', harga: 3755000, buff: '+RM30,000 Gaji Kerja' },
    { nama: 'Gurita Bulan Purnama 🐙', harga: 3939000, buff: 'Tiada' }, { nama: 'Paus Orca Bintang 🐋', harga: 4122000, buff: '+RM35,000 Gaji' },
    { nama: 'Cumi-Cumi Kosmik 🦑', harga: 4306000, buff: '+RM40,000 Gaji' }, { nama: 'Leviathan Penjaga Arus 🐲', harga: 4490000, buff: '+RM50,000 Gaji Kerja' },
    { nama: 'Ikan Tuah Kaca Dewa 🐟', harga: 4673000, buff: 'Tiada' }, { nama: 'Raja Ketam Atlantis 🦀', harga: 4857000, buff: '+RM45,000 Gaji' },
    { nama: 'Penyu Belimbing Berlian 🐢', harga: 5041000, buff: '-20% Peluang Kantoi' }, { nama: 'Ikan Duyung Hitam 🧜‍♀️', harga: 5224000, buff: '+RM60,000 Gaji' },
    { nama: 'Naga Laut Api 🐉', harga: 5408000, buff: 'Tiada' }, { nama: 'Duyung Emas 🧜', harga: 5592000, buff: 'Tiada' },
    { nama: 'Jerung Kristal 🦈', harga: 5776000, buff: 'Tiada' }, { nama: 'Gurita Bayangan 🐙', harga: 5959000, buff: 'Tiada' },
    { nama: 'Ikan Dewa Laut 🐟', harga: 6143000, buff: 'Tiada' }, { nama: 'Penyu Abadi 🐢', harga: 6327000, buff: 'Tiada' },
    { nama: 'Ular Laut Kaca 🐍', harga: 6510000, buff: 'Tiada' }, { nama: 'Burung Helang Laut 🦅', harga: 6694000, buff: 'Tiada' },
    { nama: 'Ikan Kaca Berlapis Perak', harga: 6878000, buff: 'Tiada' }, { nama: 'Siakap Mahkota Karang', harga: 7061000, buff: 'Tiada' },
    { nama: 'Kerapu Sisik Zamrud', harga: 7245000, buff: 'Tiada' }, { nama: 'Ikan Layar Gerhana', harga: 7429000, buff: 'Tiada' },
    { nama: 'Tenggiri Petir Laut', harga: 7612000, buff: 'Tiada' }, { nama: 'Ikan Bulan Pasang', harga: 7796000, buff: 'Tiada' },
    { nama: 'Barakuda Api Biru', harga: 7980000, buff: 'Tiada' }, { nama: 'Ikan Kelisa Gergasi', harga: 8163000, buff: 'Tiada' },
    { nama: 'Ikan Gelombang Perak', harga: 8347000, buff: 'Tiada' }, { nama: 'Ikan Sirip Kristal', harga: 8531000, buff: 'Tiada' },
    { nama: 'Ikan Bunga Karang Emas', harga: 8714000, buff: 'Tiada' }, { nama: 'Ikan Arus Pusaran', harga: 8898000, buff: 'Tiada' },
    { nama: 'Kerapu Taring Besi', harga: 9082000, buff: 'Tiada' }, { nama: 'Ikan Layang Bintang', harga: 9265000, buff: 'Tiada' },
    { nama: 'Ikan Mutiara Samudera', harga: 9449000, buff: 'Tiada' }, { nama: 'Ikan Tanduk Laut', harga: 9633000, buff: 'Tiada' },
    { nama: 'Ikan Sisik Obsidian', harga: 9816000, buff: 'Tiada' }, { nama: 'Ikan Pelangi Pusar', harga: 10000000, buff: 'Tiada' },
];

const BELI_CMD = { beli_rod: 'rod', beli_reel: 'reel', beli_umpan: 'umpan', beli_jala: 'jala', beli_akuarium: 'akuarium' };

export const IKAN_LEGEND = [
    { nama: 'Ikan Kabus Biru', harga: 1000000, buff: 'Tiada' }, { nama: 'Siakap Kilat Malam', harga: 1041000, buff: 'Tiada' },
    { nama: 'Ikan Ombak Berapi', harga: 1082000, buff: 'Tiada' }, { nama: 'Ikan Taming Sari', harga: 1122000, buff: 'Tiada' },
    { nama: 'Ikan Paus Kecil Berkilau', harga: 1163000, buff: 'Tiada' }, { nama: 'Sotong Gerhana', harga: 1204000, buff: 'Tiada' },
    { nama: 'Sotong Kaca Biru', harga: 1245000, buff: 'Tiada' }, { nama: 'Gurita Arus Hitam', harga: 1286000, buff: 'Tiada' },
    { nama: 'Gurita Bintang Laut', harga: 1327000, buff: 'Tiada' }, { nama: 'Sotong Lava', harga: 1367000, buff: 'Tiada' },
    { nama: 'Gurita Permata', harga: 1408000, buff: 'Tiada' }, { nama: 'Sotong Berlian', harga: 1449000, buff: 'Tiada' },
    { nama: 'Gurita Ombak Perak', harga: 1490000, buff: 'Tiada' }, { nama: 'Sotong Halilintar', harga: 1531000, buff: 'Tiada' },
    { nama: 'Gurita Kabus Ungu', harga: 1571000, buff: 'Tiada' }, { nama: 'Ketam Karang Obsidian', harga: 1612000, buff: 'Tiada' },
    { nama: 'Ketam Mutiara Biru', harga: 1653000, buff: 'Tiada' }, { nama: 'Udang Galah Api', harga: 1694000, buff: 'Tiada' },
    { nama: 'Udang Kristal Malam', harga: 1735000, buff: 'Tiada' }, { nama: 'Ketam Ombak Emas', harga: 1776000, buff: 'Tiada' },
    { nama: 'Udang Bunga Karang', harga: 1816000, buff: 'Tiada' }, { nama: 'Ketam Batu Lava', harga: 1857000, buff: 'Tiada' },
    { nama: 'Udang Pelangi Dasar', harga: 1898000, buff: 'Tiada' }, { nama: 'Ketam Gerhana', harga: 1939000, buff: 'Tiada' },
    { nama: 'Udang Karang Sakti', harga: 1980000, buff: 'Tiada' }, { nama: 'Penyu Samudera Berbintang', harga: 2020000, buff: 'Tiada' },
    { nama: 'Penyu Karang Lava', harga: 2061000, buff: 'Tiada' }, { nama: 'Penyu Kristal Biru', harga: 2102000, buff: 'Tiada' },
    { nama: 'Kura-Kura Gerhana', harga: 2143000, buff: 'Tiada' }, { nama: 'Penyu Mutiara Pusar', harga: 2184000, buff: 'Tiada' },
    { nama: 'Lumba-Lumba Kabus', harga: 2224000, buff: 'Tiada' }, { nama: 'Paus Bayang Biru', harga: 2265000, buff: 'Tiada' },
    { nama: 'Ular Laut Halilintar', harga: 2306000, buff: 'Tiada' }, { nama: 'Belut Kristal Dasar', harga: 2347000, buff: 'Tiada' },
    { nama: 'Kuda Laut Api', harga: 2388000, buff: 'Tiada' }, { nama: 'Karang Bercahaya Emas', harga: 2429000, buff: 'Tiada' },
    { nama: 'Anemon Kristal Biru', harga: 2469000, buff: 'Tiada' }, { nama: 'Bunga Karang Halilintar', harga: 2510000, buff: 'Tiada' },
    { nama: 'Karang Api Lagenda', harga: 2551000, buff: 'Tiada' }, { nama: 'Terumbu Pelangi Abadi', harga: 2592000, buff: 'Tiada' },
    { nama: 'Anemon Gerhana', harga: 2633000, buff: 'Tiada' }, { nama: 'Karang Mutiara Malam', harga: 2673000, buff: 'Tiada' },
    { nama: 'Lumut Laut Bercahaya', harga: 2714000, buff: 'Tiada' }, { nama: 'Rumpai Laut Perak', harga: 2755000, buff: 'Tiada' },
    { nama: 'Karang Obsidian', harga: 2796000, buff: 'Tiada' }, { nama: 'Ikan Kunang-Kunang Laut', harga: 2837000, buff: 'Tiada' },
    { nama: 'Ikan Lentera Dasar', harga: 2878000, buff: 'Tiada' }, { nama: 'Ikan Pendar Biru', harga: 2918000, buff: 'Tiada' },
    { nama: 'Ikan Bintang Berkilau', harga: 2959000, buff: 'Tiada' }, { nama: 'Ikan Suluh Malam', harga: 3000000, buff: 'Tiada' },
];

export const IKAN_SECRET = [
    { nama: 'Naga Kristal Kosmik', harga: 10000000, buff: 'Tiada' }, { nama: 'Jerung Tanpa Bayang', harga: 10816330, buff: 'Tiada' },
    { nama: 'Ikan Dewa Waktu', harga: 11632650, buff: 'Tiada' }, { nama: 'Leviathan Berbisik', harga: 12448980, buff: 'Tiada' },
    { nama: 'Duyung Abadi Kosmos', harga: 13265310, buff: 'Tiada' }, { nama: 'Sotong Tanpa Mata', harga: 14081630, buff: 'Tiada' },
    { nama: 'Gurita Dimensi', harga: 14897960, buff: 'Tiada' }, { nama: 'Ikan Matahari Hitam', harga: 15714290, buff: 'Tiada' },
    { nama: 'Penyu Ribuan Zaman', harga: 16530610, buff: 'Tiada' }, { nama: 'Kraken Berbintang', harga: 17346940, buff: 'Tiada' },
    { nama: 'Ikan Bintang Terakhir', harga: 18163270, buff: 'Tiada' }, { nama: 'Ikan Tujuh Lautan', harga: 18979590, buff: 'Tiada' },
    { nama: 'Ikan Rahsia Dasar Abadi', harga: 19795920, buff: 'Tiada' }, { nama: 'Naga Samudera Biru Tua', harga: 20612240, buff: 'Tiada' },
    { nama: 'Burung Ombak Abadi', harga: 21428570, buff: 'Tiada' }, { nama: 'Ikan Kiamat Perak', harga: 22244900, buff: 'Tiada' },
    { nama: 'Ikan Mahkota Bulan Hitam', harga: 23061220, buff: 'Tiada' }, { nama: 'Penyu Permata Kosmos', harga: 23877550, buff: 'Tiada' },
    { nama: 'Ikan Zamrud Abadi', harga: 24693880, buff: 'Tiada' }, { nama: 'Jerung Kabut Purba', harga: 25510200, buff: 'Tiada' },
    { nama: 'Ikan Cermin Samudera', harga: 26326530, buff: 'Tiada' }, { nama: 'Gurita Mahkota Bintang', harga: 27142860, buff: 'Tiada' },
    { nama: 'Ikan Kunci Dasar', harga: 27959180, buff: 'Tiada' }, { nama: 'Naga Lautan Tanpa Hujung', harga: 28775510, buff: 'Tiada' },
    { nama: 'Duyung Kristal Hitam', harga: 29591840, buff: 'Tiada' }, { nama: 'Ikan Api Kosmik', harga: 30408160, buff: 'Tiada' },
    { nama: 'Leviathan Gerhana Bulan', harga: 31224490, buff: 'Tiada' }, { nama: 'Ikan Waktu Berputar', harga: 32040820, buff: 'Tiada' },
    { nama: 'Sotong Kosmos Sakti', harga: 32857140, buff: 'Tiada' }, { nama: 'Ikan Halimunan Lautan', harga: 33673470, buff: 'Tiada' },
    { nama: 'Ikan Rubi Abadi', harga: 34489800, buff: 'Tiada' }, { nama: 'Penyu Bintang Hitam', harga: 35306120, buff: 'Tiada' },
    { nama: 'Jerung Bulan Tenggelam', harga: 36122450, buff: 'Tiada' }, { nama: 'Ikan Jiwa Samudera', harga: 36938780, buff: 'Tiada' },
    { nama: 'Gurita Waktu Lama', harga: 37755100, buff: 'Tiada' }, { nama: 'Ikan Angin Dasar Laut', harga: 38571430, buff: 'Tiada' },
    { nama: 'Naga Kristal Biru Malam', harga: 39387760, buff: 'Tiada' }, { nama: 'Ikan Hujan Kosmos', harga: 40204080, buff: 'Tiada' },
    { nama: 'Penyu Kabus Purba', harga: 41020410, buff: 'Tiada' }, { nama: 'Ikan Gelombang Abadi', harga: 41836730, buff: 'Tiada' },
    { nama: 'Ikan Cahaya Kosmik', harga: 42653060, buff: 'Tiada' }, { nama: 'Jerung Kristal Bintang', harga: 43469390, buff: 'Tiada' },
    { nama: 'Ikan Lukisan Dasar', harga: 44285710, buff: 'Tiada' }, { nama: 'Duyung Abadi Hitam', harga: 45102040, buff: 'Tiada' },
    { nama: 'Ikan Mahkota Samudera', harga: 45918370, buff: 'Tiada' }, { nama: 'Gurita Kabus Kosmik', harga: 46734690, buff: 'Tiada' },
    { nama: 'Naga Bintang Lautan', harga: 47551020, buff: 'Tiada' }, { nama: 'Ikan Jam Dasar', harga: 48367350, buff: 'Tiada' },
    { nama: 'Penyu Tujuh Bintang', harga: 49183670, buff: 'Tiada' }, { nama: 'Ikan Takdir Samudera', harga: 50000000, buff: 'Tiada' },
];

export const IKAN_FOSSIL = [
    { nama: 'Inlaid Jeweled Fish', harga: 50000000, buff: 'Tiada' }, { nama: 'Carbon-Scaled Fish', harga: 51020000, buff: 'Tiada' },
    { nama: 'Ancient Footprint-Fish', harga: 52040000, buff: 'Tiada' }, { nama: 'Stone-Striped Fish', harga: 53060000, buff: 'Tiada' },
    { nama: 'Mossy Ancient Fish', harga: 54080000, buff: 'Tiada' }, { nama: 'Stone-Horned Fish', harga: 55100000, buff: 'Tiada' },
    { nama: 'Ancient Centipede-Fish', harga: 56120000, buff: 'Tiada' }, { nama: 'Fossil Batfish', harga: 57140000, buff: 'Tiada' },
    { nama: 'Bone-Fin Fish', harga: 58160000, buff: 'Tiada' }, { nama: 'Ancient Stone Shard Fish', harga: 59180000, buff: 'Tiada' },
    { nama: 'Old Emerald Stone Fish', harga: 60200000, buff: 'Tiada' }, { nama: 'Black Jet Stone Fish', harga: 61220000, buff: 'Tiada' },
    { nama: 'Rocky Prehistoric Stingray', harga: 62240000, buff: 'Tiada' }, { nama: 'Fossil Flower Fish', harga: 63270000, buff: 'Tiada' },
    { nama: 'Carved Tribal Stone Fish', harga: 64290000, buff: 'Tiada' }, { nama: 'Stone Wave Fish', harga: 65310000, buff: 'Tiada' },
    { nama: 'Layered Sedimentary Rock Fish', harga: 66330000, buff: 'Tiada' }, { nama: 'Ancient Shelled Fish', harga: 67350000, buff: 'Tiada' },
    { nama: 'Sand-Glittering Ancient Fish', harga: 68370000, buff: 'Tiada' }, { nama: 'Old Sandstone Fish', harga: 69390000, buff: 'Tiada' },
    { nama: 'Winged Prehistoric Fish', harga: 70410000, buff: 'Tiada' }, { nama: 'Fossil Moss Fish', harga: 71430000, buff: 'Tiada' },
    { nama: 'Ancient Skeleton Fish', harga: 72450000, buff: 'Tiada' }, { nama: 'Stone-Eyed Fish', harga: 73470000, buff: 'Tiada' },
    { nama: 'Mysterious Nameless Shadow Fossil Fish', harga: 74490000, buff: 'Tiada' }, { nama: 'Ancient Trilobite Fish', harga: 75510000, buff: 'Tiada' },
    { nama: 'Stone Ammonite Fish', harga: 76530000, buff: 'Tiada' }, { nama: 'Ancient Coelacanth', harga: 77550000, buff: 'Tiada' },
    { nama: 'Prehistoric Armored Dunkleosteus Fish', harga: 78570000, buff: 'Tiada' }, { nama: 'Spiny Prehistoric Shark', harga: 79590000, buff: 'Tiada' },
    { nama: 'Limestone-Scaled Fish', harga: 80610000, buff: 'Tiada' }, { nama: 'Fossil Bone Fish', harga: 81630000, buff: 'Tiada' },
    { nama: 'Rocky Prehistoric Crab', harga: 82650000, buff: 'Tiada' }, { nama: 'Fossil Prehistoric Shrimp', harga: 83670000, buff: 'Tiada' },
    { nama: 'Scaled Prehistoric Turtle Fish', harga: 84690000, buff: 'Tiada' }, { nama: 'Prehistoric Sabertooth Fish', harga: 85710000, buff: 'Tiada' },
    { nama: 'Old Stone Stingray', harga: 86730000, buff: 'Tiada' }, { nama: 'Amber-Scaled Fish', harga: 87760000, buff: 'Tiada' },
    { nama: 'Ancient Resin Fish', harga: 88780000, buff: 'Tiada' }, { nama: 'Old Coral-Scaled Fish', harga: 89800000, buff: 'Tiada' },
    { nama: 'Ancient Mud Fish', harga: 90820000, buff: 'Tiada' }, { nama: 'Ancient Iron-Jaw Fish', harga: 91840000, buff: 'Tiada' },
    { nama: 'Glowing Stone Fish', harga: 92860000, buff: 'Tiada' }, { nama: 'Green Fossil-Fin Fish', harga: 93880000, buff: 'Tiada' },
    { nama: 'Horned Ancient Fish', harga: 94900000, buff: 'Tiada' }, { nama: 'Golden Ammonite Fish', harga: 95920000, buff: 'Tiada' },
    { nama: 'Ancient Serrated Sawtooth Fish', harga: 96940000, buff: 'Tiada' }, { nama: 'Old Ocean Stone Fish', harga: 97960000, buff: 'Tiada' },
    { nama: 'Ancient Crystal Fish', harga: 98980000, buff: 'Tiada' }, { nama: 'Stone Egg Fish', harga: 100000000, buff: 'Tiada' },
];

export const IKAN_UNCOMMON = [
    { nama: 'Ikan Sotong Hijau Lumut', harga: 50000, buff: 'Tiada' }, { nama: 'Ikan Layang Pandan', harga: 51000, buff: 'Tiada' },
    { nama: 'Ikan Puyu Hijau', harga: 52000, buff: 'Tiada' }, { nama: 'Ikan Kerisi Daun', harga: 53000, buff: 'Tiada' },
    { nama: 'Ikan Belanak Zamrud', harga: 54000, buff: 'Tiada' }, { nama: 'Ikan Cencaru Hijau', harga: 55000, buff: 'Tiada' },
    { nama: 'Ikan Tenggiri Daun', harga: 56000, buff: 'Tiada' }, { nama: 'Ikan Kerapu Lumut', harga: 57000, buff: 'Tiada' },
    { nama: 'Ikan Bawal Pucuk', harga: 58000, buff: 'Tiada' }, { nama: 'Ikan Kembung Hijau', harga: 59000, buff: 'Tiada' },
    { nama: 'Ikan Selar Zamrud', harga: 60000, buff: 'Tiada' }, { nama: 'Ikan Sebelah Lumut', harga: 61000, buff: 'Tiada' },
    { nama: 'Ikan Pari Pandan', harga: 62000, buff: 'Tiada' }, { nama: 'Ikan Keli Lumut', harga: 63000, buff: 'Tiada' },
    { nama: 'Ikan Haruan Hijau', harga: 64000, buff: 'Tiada' }, { nama: 'Ikan Tilapia Daun', harga: 65000, buff: 'Tiada' },
    { nama: 'Ikan Toman Zamrud', harga: 66000, buff: 'Tiada' }, { nama: 'Ikan Jenahak Pucuk', harga: 67000, buff: 'Tiada' },
    { nama: 'Ikan Siakap Daun', harga: 68000, buff: 'Tiada' }, { nama: 'Ikan Gelama Hijau', harga: 69000, buff: 'Tiada' },
    { nama: 'Ikan Mabong Lumut', harga: 70000, buff: 'Tiada' }, { nama: 'Ikan Tamban Pandan', harga: 71000, buff: 'Tiada' },
    { nama: 'Ikan Bilis Zamrud', harga: 72000, buff: 'Tiada' }, { nama: 'Ikan Patin Pucuk', harga: 73000, buff: 'Tiada' },
    { nama: 'Ikan Kedera Hijau', harga: 74000, buff: 'Tiada' }, { nama: 'Ikan Bujuk Lumut', harga: 76000, buff: 'Tiada' },
    { nama: 'Ikan Alu-Alu Daun', harga: 77000, buff: 'Tiada' }, { nama: 'Ikan Todak Zamrud', harga: 78000, buff: 'Tiada' },
    { nama: 'Ikan Kerapu Pandan', harga: 79000, buff: 'Tiada' }, { nama: 'Ikan Merah Pucuk', harga: 80000, buff: 'Tiada' },
    { nama: 'Ikan Kerisi Lumut', harga: 81000, buff: 'Tiada' }, { nama: 'Ikan Bawal Zamrud', harga: 82000, buff: 'Tiada' },
    { nama: 'Ikan Kembung Pucuk', harga: 83000, buff: 'Tiada' }, { nama: 'Ikan Selar Lumut', harga: 84000, buff: 'Tiada' },
    { nama: 'Ikan Tenggiri Pandan', harga: 85000, buff: 'Tiada' }, { nama: 'Ikan Keli Zamrud', harga: 86000, buff: 'Tiada' },
    { nama: 'Ikan Sembilang Daun', harga: 87000, buff: 'Tiada' }, { nama: 'Ikan Parang Lumut', harga: 88000, buff: 'Tiada' },
    { nama: 'Ikan Pinjal Hijau', harga: 89000, buff: 'Tiada' }, { nama: 'Ikan Lampam Pandan', harga: 90000, buff: 'Tiada' },
    { nama: 'Ikan Sebarau Pucuk', harga: 91000, buff: 'Tiada' }, { nama: 'Ikan Kaci Zamrud', harga: 92000, buff: 'Tiada' },
    { nama: 'Ikan Tembakul Lumut', harga: 93000, buff: 'Tiada' }, { nama: 'Ikan Pelitup Daun', harga: 94000, buff: 'Tiada' },
    { nama: 'Ikan Terubok Hijau', harga: 95000, buff: 'Tiada' }, { nama: 'Ikan Udang Pandan', harga: 96000, buff: 'Tiada' },
    { nama: 'Ketam Lumut Hijau', harga: 97000, buff: 'Tiada' }, { nama: 'Ketam Daun Zamrud', harga: 98000, buff: 'Tiada' },
    { nama: 'Sotong Pandan', harga: 99000, buff: 'Tiada' }, { nama: 'Udang Lumut Zamrud', harga: 100000, buff: 'Tiada' },
];

export const IKAN_EPIC = [
    { nama: 'Penyu Karang Mutiara', harga: 3000000, buff: 'Tiada' }, { nama: 'Sotong Gergasi Dalam', harga: 3102000, buff: 'Tiada' },
    { nama: 'Ketam Batu Kristal', harga: 3204000, buff: 'Tiada' }, { nama: 'Udang Karang Sutera', harga: 3306000, buff: 'Tiada' },
    { nama: 'Kuda Laut Bulan', harga: 3408000, buff: 'Tiada' }, { nama: 'Jerung Kaca Samudera', harga: 3510000, buff: 'Tiada' },
    { nama: 'Pari Bayang Karang', harga: 3612000, buff: 'Tiada' }, { nama: 'Gurita Lumut Batu', harga: 3714000, buff: 'Tiada' },
    { nama: 'Ikan Kaloi Samudera', harga: 3816000, buff: 'Tiada' }, { nama: 'Duyung Karang Dewi', harga: 3918000, buff: 'Tiada' },
    { nama: 'Siput Mutiara Dasar', harga: 4020000, buff: 'Tiada' }, { nama: 'Bintang Laut Purba', harga: 4122000, buff: 'Tiada' },
    { nama: 'Ikan Dewa Teluk', harga: 4224000, buff: 'Tiada' }, { nama: 'Kerang Lautan Dalam', harga: 4327000, buff: 'Tiada' },
    { nama: 'Ikan Kaca Lautan', harga: 4429000, buff: 'Tiada' }, { nama: 'Penyu Abadi Karang', harga: 4531000, buff: 'Tiada' },
    { nama: 'Ikan Pedang Dasar', harga: 4633000, buff: 'Tiada' }, { nama: 'Sotong Batu Samudera', harga: 4735000, buff: 'Tiada' },
    { nama: 'Ketam Karang Dewa', harga: 4837000, buff: 'Tiada' }, { nama: 'Ikan Naga Laut', harga: 4939000, buff: 'Tiada' },
    { nama: 'Siput Karang Gemilang', harga: 5041000, buff: 'Tiada' }, { nama: 'Kuda Laut Dasar', harga: 5143000, buff: 'Tiada' },
    { nama: 'Udang Mutiara Teluk', harga: 5245000, buff: 'Tiada' }, { nama: 'Ikan Lumba Dewa', harga: 5347000, buff: 'Tiada' },
    { nama: 'Penyu Batu Lautan', harga: 5449000, buff: 'Tiada' }, { nama: 'Gurita Dewa Karang', harga: 5551000, buff: 'Tiada' },
    { nama: 'Ikan Pari Karang Dewi', harga: 5653000, buff: 'Tiada' }, { nama: 'Jerung Dewa Samudera', harga: 5755000, buff: 'Tiada' },
    { nama: 'Ketam Mutiara Dasar', harga: 5857000, buff: 'Tiada' }, { nama: 'Sotong Karang Gemilang', harga: 5959000, buff: 'Tiada' },
    { nama: 'Ikan Cahaya Teluk', harga: 6061000, buff: 'Tiada' }, { nama: 'Bintang Laut Dewi', harga: 6163000, buff: 'Tiada' },
    { nama: 'Kerang Dewa Lautan', harga: 6265000, buff: 'Tiada' }, { nama: 'Ikan Dewi Karang', harga: 6367000, buff: 'Tiada' },
    { nama: 'Penyu Gemilang Dasar', harga: 6469000, buff: 'Tiada' }, { nama: 'Udang Batu Dewa', harga: 6571000, buff: 'Tiada' },
    { nama: 'Ikan Kaca Dewa', harga: 6673000, buff: 'Tiada' }, { nama: 'Duyung Samudera Batu', harga: 6776000, buff: 'Tiada' },
    { nama: 'Siput Kristal Teluk', harga: 6878000, buff: 'Tiada' }, { nama: 'Ikan Naga Karang', harga: 6980000, buff: 'Tiada' },
    { nama: 'Gurita Mutiara Dewa', harga: 7082000, buff: 'Tiada' }, { nama: 'Kuda Laut Gemilang', harga: 7184000, buff: 'Tiada' },
    { nama: 'Ketam Dewi Lautan', harga: 7286000, buff: 'Tiada' }, { nama: 'Jerung Karang Dewi', harga: 7388000, buff: 'Tiada' },
    { nama: 'Ikan Pari Gemilang', harga: 7490000, buff: 'Tiada' }, { nama: 'Penyu Dewa Teluk', harga: 7592000, buff: 'Tiada' },
    { nama: 'Sotong Dewi Samudera', harga: 7694000, buff: 'Tiada' }, { nama: 'Bintang Laut Gemilang', harga: 7796000, buff: 'Tiada' },
    { nama: 'Ikan Kerang Dasar', harga: 7898000, buff: 'Tiada' }, { nama: 'Udang Samudera Dewa', harga: 8000000, buff: 'Tiada' },
];

export default {
    name: 'mancing',
    alias: ['ikan', 'akuarium', 'bela_ikan', 'jual_ikan', 'jual_akuarium', 'kedai_pancing', 'beli_pancing', 'beli_rod', 'beli_reel', 'beli_umpan', 'beli_jala', 'beli_akuarium', 'jala'],
    execute: async ({ sock, m, user, db }) => {
        try {
            const jid = m.key.remoteJid;
            const senderId = m.senderJid || m.key.participant || jid;
            const teks = m.message?.conversation || m.message?.extendedTextMessage?.text || '';
            const args = teks.trim().split(' ').slice(1);
            const cmd = teks.slice(1).trim().split(' ')[0].toLowerCase();

            // SUNTIKAN SISTEM: Daftar User dalam Local JSON Database jika belum wujud
            if (!pancingDB[senderId]) {
                pancingDB[senderId] = {
                    rod: { nama: 'Tali Rafia', buff_rare: 0 },
                    reel: { nama: 'Tiada', buff_mitos: 0 },
                    umpan: { nama: 'Tiada', qty: 0, bonus_all: 0 },
                    jala: { nama: 'Tiada', qty: 0, min_tangkapan: 0, max_tangkapan: 0 },
                    akuarium: { nama: 'Balang Kuih (Percuma)', slot: 1, ikan: [] },
                    tong_ikan: []
                };
                savePancingDB();
            }

            const pData = pancingDB[senderId];

            if (cmd === 'kedai_pancing') {
                let ui = `╔═════════════════════════════╗\n    🎣 𝗞𝗘𝗗𝗔𝗜 𝗣𝗔𝗡𝗖𝗜𝗡𝗚 𝗣𝗥𝗢 (𝗛𝗔𝗥𝗗𝗖𝗢𝗥𝗘)\n╠═════════════════════════════╣\n\n`;
                const gambar = await renderKedai();
                return sock.sendMessage(jid, {
                    image: gambar,
                    caption: '🛒 *Cara beli:* `.beli_rod [no]` · `.beli_reel [no]` · `.beli_umpan [no]` · `.beli_jala [no]` · `.beli_akuarium [no]`',
                }, { quoted: m });
            }

            if (cmd === 'beli_pancing' || BELI_CMD[cmd]) {
                const kategori = BELI_CMD[cmd] || args[0]?.toLowerCase();
                const id = BELI_CMD[cmd] ? args[0] : args[1];
                if (!['rod', 'reel', 'umpan', 'jala', 'akuarium'].includes(kategori) || !id) return sock.sendMessage(jid, { text: `❌ Format: \`.beli_pancing [rod/reel/umpan/jala/akuarium] [nombor]\`` }, { quoted: m });
                
                const item = KEDAI[kategori][id];
                if (!item) return sock.sendMessage(jid, { text: `❌ Kod nombor tak wujud dalam kedai.` }, { quoted: m });
                const perluLv = KEDAI_LV[kategori]?.[id] || 1;
                if (levelOf(user) < perluLv) return sock.sendMessage(jid, { text: `🔒 ${item.nama} dibuka pada level ${perluLv}. Level awak sekarang ${levelOf(user)}.` }, { quoted: m });
                if ((user.wallet || 0) < item.harga) return sock.sendMessage(jid, { text: `❌ Duit poket tak cukup RM ${item.harga.toLocaleString()}!` }, { quoted: m });

                user.wallet -= item.harga;
                
                // Simpan semua medan buff item (bukan sebahagian sahaja)
                const { harga: _h, ket: _k, ...simpanItem } = item;
                if (kategori === 'akuarium') {
                    const ikanLama = pData.akuarium.ikan || [];
                    pData.akuarium = { ...simpanItem, ikan: ikanLama };
                } else if (kategori === 'umpan' || kategori === 'jala') {
                    if (pData[kategori].nama === item.nama) {
                        pData[kategori].qty += item.qty;
                    } else {
                        pData[kategori] = { ...simpanItem };
                    }
                } else {
                    pData[kategori] = { ...simpanItem };
                }

                savePancingDB(); 
                await db.saveUser(user);

                return sock.sendMessage(jid, { text: `✅ Pembayaran disahkan!\n\nKau telah membeli *${item.nama}*.\n${item.ket || ''}` }, { quoted: m });
            }

            if (cmd === 'mancing') {
                const now = Date.now();

                // Newbie (akaun <= 7 hari): 3 cast percuma tanpa umpan
                user.stats = user.stats || {};
                const baruAkaun = user.createdAt && (now - user.createdAt) < 7 * 864e5;
                if (user.stats.free_mancing === undefined && baruAkaun) user.stats.free_mancing = 3;
                const percuma = (user.stats.free_mancing || 0) > 0;

                if (!percuma && (!pData.umpan || pData.umpan.qty <= 0)) {
                    return sock.sendMessage(jid, { text: `❌ Kotak umpan kosong! Pergi borong di \`.kedai_pancing\` dulu.` }, { quoted: m });
                }
                if (percuma) { user.stats.free_mancing -= 1; await db.saveUser(user); }
                else { pData.umpan.qty -= 1; }


                // NERF PELUANG: Mitos (0.2%), Rare (5%), Biasa (60%)
                const rng = Math.random();
                const pilih = arr => arr[Math.floor(Math.random() * arr.length)];
                let rarity, ikanDapat;
                const ev = activeEvent(), tide = ev?.code === 'MYTHIC_TIDE' ? 0.03 : 0, frenzy = ev?.code === 'MEGA_HARVEST' ? 0.08 : 0;
                // Kadar tangkapan (jumlah 100%): secret 0.05%, mythic 0.45%, legend 1.5%, rare 12%, biasa 65%, sampah selebihnya
                const bufMitos = (pData.umpan.bonus_all || 0) * 0.1; // reel tak tambah chance Mythic (reel tambah saiz tangkapan)
                const umpanBonus = pData.umpan?.bonus_all || 0;   // umpan: +0.3% Rare & +0.05% Legend setiap 1%
                const rareBuf = Math.min(0.10, frenzy + (pData.rod.buff_rare || 0) + umpanBonus * 0.3);
                const rodLuck = pData.rod?.buff_luck || 0;
                const luckAll = luckBreakdown(pData).total / 100; // SATU nilai Luck: joran + akuarium + umpan          // luck joran (%): tambah Legend & Secret
                const akuLegend = pData.akuarium?.luck_legend || 0; // luck akuarium
                const akuSecret = pData.akuarium?.luck_secret || 0;
                const T_FOSSIL = 0.0005;                       // fosil: 0.02% (lebih rendah dari Secret)
                const T_SECRET = T_FOSSIL + 0.002 + luckAll * 0.02;
                const T_MITOS = T_SECRET + 0.008 + tide + Math.min(0.01, bufMitos); // luck mythic max +1%
                const T_LEGEND = T_MITOS + 0.03 + luckAll * 0.3;
                const T_EPIC = T_LEGEND + 0.05 + luckAll * 0.2;
                const T_RARE = T_EPIC + 0.12 + rareBuf + luckAll * 0.1;
                const T_UNCOMMON = T_RARE + 0.20;
                const T_BIASA = T_UNCOMMON + 0.44;
                if (rng < T_FOSSIL) { rarity = 'fossil'; ikanDapat = pilih(IKAN_FOSSIL); }
                else if (rng < T_SECRET) { rarity = 'secret'; ikanDapat = pilih(IKAN_SECRET); }
                else if (rng < T_MITOS) { rarity = 'mitos'; ikanDapat = pilih(IKAN_MITOS); }
                else if (rng < T_LEGEND) { rarity = 'legend'; ikanDapat = pilih(IKAN_LEGEND); }
                else if (rng < T_EPIC) { rarity = 'epic'; ikanDapat = pilih(IKAN_EPIC); }
                else if (rng < T_RARE) { rarity = 'rare'; ikanDapat = pilih(IKAN_RARE); }
                else if (rng < T_UNCOMMON) { rarity = 'uncommon'; ikanDapat = pilih(IKAN_UNCOMMON); }
                else if (rng < T_BIASA) { rarity = 'biasa'; ikanDapat = pilih(IKAN_BIASA); }
                else { rarity = 'sampah'; ikanDapat = pilih(SAMPAH); }

                ikanDapat = { ...ikanDapat, rarity, harga: Math.round(ikanDapat.harga * penggandaMancing(user)) };
                (pData.dex ||= {})[ikanDapat.nama] = true;
                user.stats = user.stats || {}; user.stats['season_' + rarity] = (user.stats['season_' + rarity] || 0) + 1; user.stats.season_total = (user.stats.season_total || 0) + 1; // progres task season
                beriXp(user, rarity === 'fossil' ? 150 : rarity === 'epic' ? 40 : rarity === 'uncommon' ? 8 : rarity === 'secret' ? 120 : rarity === 'mitos' ? 50 : rarity === 'legend' ? 30 : rarity === 'rare' ? 15 : 5, 'mancing');
                pData.tong_ikan.push(ikanDapat);
                catatSejarah(pData, ikanDapat, rarity);
                try {
                    user.stats = user.stats || {}; user.stats.fish_caught = (user.stats.fish_caught || 0) + 1;
                    await db.saveUser(user);
                    if (rarity === 'mitos') await logEvent({ type: 'mitos', actor: senderId, nama: ikanDapat.nama, group: jid });
                } catch (e) { console.error('[MANCING STAT]', e.message); }

                if (pData.umpan.qty <= 0) {
                    pData.umpan = { nama: 'Tiada', qty: 0, bonus_all: 0 };
                }

                savePancingDB();
                
                let displayBuff = '';

let caption = `🎣 *TANGKAPAN JORAN*\n\n🐟 *${ikanDapat.nama}*\n💵 Nilai: RM ${ikanDapat.harga.toLocaleString()}${displayBuff}\n\n🎣 Sisa Umpan (${pData.umpan.nama || 'Tiada'}): ${pData.umpan.qty}x`;
if (typeof caption === 'string') { const lk = luckBreakdown(pData); caption += '\n🍀 Luck: ' + lk.total.toFixed(2) + '% [' + (lk.total >= 20 ? 'TINGGI' : lk.total >= 8 ? 'SEDERHANA' : 'RENDAH') + '] (joran ' + lk.joran.toFixed(2) + '% · akuarium ' + lk.akuarium.toFixed(2) + '% · umpan ' + lk.umpan.toFixed(2) + '%)'; }
if (typeof caption === 'string') caption += '\n\n💡 Lepas ni: .jual_ikan [no] untuk jual, .akuarium untuk simpan, .album untuk koleksi, .history_ikan untuk lihat sejarah.';
                try {
                    const img = renderCatchCard({ nama: ikanDapat.nama, rarity, harga: ikanDapat.harga, saiz: 1 + (pData.reel.buff_saiz || 0), owner: user?.name || 'Warga Gelap', arahan: 'SIMPAN: .ikan  |  .akuarium [no]     JUAL: .jual_ikan' });
                    const tag = rarity === 'mitos' ? `🚨🚨 *BERITA UTAMA!* @${senderId.split('@')[0]} tangkap *${ikanDapat.nama}*! 🚨🚨\n\n` : '';
                    return sock.sendMessage(jid, { image: img, caption: tag + caption, mentions: rarity === 'mitos' ? [senderId] : [] }, { quoted: m });
                } catch (e) {
                    console.error('[CARD ERROR]', e.message);
                }
                return sock.sendMessage(jid, { text: caption }, { quoted: m });
            }

            if (cmd === 'jala') {
                const now = Date.now();
                // Cooldown jala: 1 minit (60,000 ms)
                if (now - (cdMancing.get(senderId + '_jala') || 0) < 30000) {
                    return sock.sendMessage(jid, { text: `⏳ Jala sedang dikeringkan! Tunggu ${Math.ceil((30000 - (now - (cdMancing.get(senderId + '_jala') || 0))) / 1000)} saat lagi.` }, { quoted: m });
                }

                if (!pData.jala || pData.jala.qty <= 0) {
                    return sock.sendMessage(jid, { text: `❌ Jala awak tiada atau dah koyak! Pergi beli jala baharu di \`.kedai_pancing\`.` }, { quoted: m });
                }

                cdMancing.set(senderId + '_jala', now);
                
                let statusJala = "✅ Jala masih elok tanpa calar.";
                
                // NERF KETAHANAN: 45% peluang jala koyak setiap tebaran
                if (Math.random() < 0.45) { 
                    pData.jala.qty -= 1;
                    statusJala = "⚠️ Jala tersangkut karang! (Ketahanan -1)";
                }

                const minT = pData.jala.min_tangkapan || 2;
                const maxT = pData.jala.max_tangkapan || 4;
                const jumlahTangkapan = Math.floor(Math.random() * (maxT - minT + 1)) + minT;

                let hasilJalaTeks = `🕸️ *TEBARAN JALA BERJAYA!* 🕸️\nKau sauk air laut dan naikkan:\n\n`;
                let totalHarga = 0;
                const koleksiJala = [];

                for (let i = 0; i < jumlahTangkapan; i++) {
                    const rngJala = Math.random();
                    // Drop rate Hardcore untuk Jala
                    const luckJala = luckBreakdown(pData).total / 100; // SATU nilai Luck, sama dengan memancing
                    const jFossil = 0.0005, jSecret = jFossil + 0.002 + (pData.jala.bonus_secret || 0) + luckJala * 0.02, jMitos = jSecret + 0.008 + Math.min(0.01, pData.jala.bonus_mitos || 0), jLegend = jMitos + 0.03 + (pData.jala.bonus_legend || 0) + luckJala * 0.3, jEpic = jLegend + 0.05 + luckJala * 0.2, jRare = jEpic + 0.12 + Math.min(0.02, pData.jala.bonus_rare || 0) + (pData.rod?.buff_luck || 0) * 0.1, jUncommon = jRare + 0.20, jBiasa = jUncommon + 0.44;
                    let tangkapan = rngJala < jFossil ? IKAN_FOSSIL[Math.floor(Math.random() * IKAN_FOSSIL.length)] : rngJala < jSecret ? IKAN_SECRET[Math.floor(Math.random() * IKAN_SECRET.length)] :
                                    rngJala < jMitos ? IKAN_MITOS[Math.floor(Math.random() * IKAN_MITOS.length)] :
                                    rngJala < jLegend ? IKAN_LEGEND[Math.floor(Math.random() * IKAN_LEGEND.length)] :
                                    rngJala < jEpic ? IKAN_EPIC[Math.floor(Math.random() * IKAN_EPIC.length)] : rngJala < jRare ? IKAN_RARE[Math.floor(Math.random() * IKAN_RARE.length)] :
                                    rngJala < jUncommon ? IKAN_UNCOMMON[Math.floor(Math.random() * IKAN_UNCOMMON.length)] : rngJala < jBiasa ? IKAN_BIASA[Math.floor(Math.random() * IKAN_BIASA.length)] : SAMPAH[Math.floor(Math.random() * SAMPAH.length)];

                    const rarJala = IKAN_EPIC.includes(tangkapan) ? 'epic' : IKAN_FOSSIL.includes(tangkapan) ? 'fossil' : IKAN_SECRET.includes(tangkapan) ? 'secret' : IKAN_MITOS.includes(tangkapan) ? 'mitos' : IKAN_LEGEND.includes(tangkapan) ? 'legend' : IKAN_RARE.includes(tangkapan) ? 'rare' : IKAN_UNCOMMON.includes(tangkapan) ? 'uncommon' : SAMPAH.includes(tangkapan) ? 'sampah' : 'biasa';
                    tangkapan = { ...tangkapan, rarity: rarJala, harga: Math.round(tangkapan.harga * penggandaJala(user)) };
                    koleksiJala.push({ nama: tangkapan.nama, harga: tangkapan.harga, rarity: rarJala });
                    pData.tong_ikan.push(tangkapan);
                    catatSejarah(pData, tangkapan, rarJala);
                    totalHarga += tangkapan.harga;
                    
                    // Paparkan buff jika ada
                    let displayBuff = tangkapan.buff !== 'Tiada' ? ` ⚡ [${tangkapan.buff}]` : '';
                    hasilJalaTeks += `▪️ ${tangkapan.nama} (RM ${tangkapan.harga.toLocaleString()})${displayBuff}\n`;
                }

                let sisaJalaDisplay = pData.jala.qty;
                if (pData.jala.qty <= 0) {
                    statusJala = "💥 Jala koyak rabak sepenuhnya dan tak boleh diguna lagi!";
                    sisaJalaDisplay = 0;
                    pData.jala = { nama: 'Tiada', qty: 0, min_tangkapan: 0, max_tangkapan: 0 };
                }

                savePancingDB();

                hasilJalaTeks += `\n📦 Jumlah Tangkapan: *${jumlahTangkapan} Ekor*\n` +
                                 `💵 Anggaran Nilai Pasaran: *RM ${totalHarga.toLocaleString()}*\n\n` +
                                 `[ ${statusJala} ]\n🕸️ Sisa Ketahanan: ${sisaJalaDisplay}x`;

                if (koleksiJala.length) {
                    for (const halaman of renderJalaPages(koleksiJala)) await sock.sendMessage(jid, { image: halaman }, { quoted: m }).catch(() => {});
                }
                return sock.sendMessage(jid, { text: hasilJalaTeks }, { quoted: m });
            }

            if (cmd === 'ikan') {
                if (!pData.tong_ikan || pData.tong_ikan.length === 0) return sock.sendMessage(jid, { text: `🐟 Tong ikan kosong.` }, { quoted: m });
                let senarai = `╔═════════════════════════════╗\n    🐟 𝗧𝗢𝗡𝗚 𝗜𝗞𝗔𝗡\n╠═════════════════════════════╣\n`;
                pData.tong_ikan.forEach((i, idx) => senarai += `║ [${idx + 1}] ${i.nama} (RM ${i.harga.toLocaleString()})\n║ ↳ Buff: ${i.buff}\n`);
                senarai += `╚═════════════════════════════╝\n💡 Guna: \`.bela_ikan [no]\` atau \`.jual_ikan\``;
                return sock.sendMessage(jid, { text: senarai }, { quoted: m });
            }

            if (cmd === 'akuarium') {
                const ak = pData.akuarium;
                const gambar = await renderAkuarium(ak);
                const senarai = ak.ikan.map((i, idx) => `${idx + 1}. ${i.nama} · ${i.buff}`).join('\n') || 'Belum ada ikan.';
                return sock.sendMessage(jid, { image: gambar, caption: `🌊 *${ak.nama}* [${ak.ikan.length}/${ak.slot}]\n${senarai}\n\n💡 Jual ikan berharga: \`.jual_akuarium [no]\`` }, { quoted: m });
            }

            if (cmd === 'bela_ikan') {
                const ak = pData.akuarium;
                const indeks = parseInt(args[0]) - 1;
                
                if (isNaN(indeks) || !pData.tong_ikan[indeks]) return sock.sendMessage(jid, { text: `❌ Nombor ikan tak sah. Rujuk \`.ikan\`` }, { quoted: m });
                if (ak.ikan.length >= ak.slot) return sock.sendMessage(jid, { text: `❌ ${ak.nama} dah penuh! Kena upgrade akuarium kat kedai.` }, { quoted: m });

                const ikanPilihan = pData.tong_ikan[indeks];
                if (ikanPilihan.buff === 'Tiada') return sock.sendMessage(jid, { text: `❌ Ikan ni takde buff, buang masa je bela. Jual!` }, { quoted: m });

                ak.ikan.push(ikanPilihan);
                pData.tong_ikan.splice(indeks, 1);
                savePancingDB();

                return sock.sendMessage(jid, { text: `🌊 Awak masukkan *${ikanPilihan.nama}* ke dalam ${ak.nama}.\nIkan disimpan dalam akuarium.` }, { quoted: m });
            }

            if (cmd === 'jual_ikan') {
                if (!pData.tong_ikan || pData.tong_ikan.length === 0) return sock.sendMessage(jid, { text: '❌ Tong ikan kosong.' }, { quoted: m });
                let untung = 0;
                pData.tong_ikan.forEach(i => untung += i.harga);
                user.wallet += untung;
                pData.tong_ikan = []; 
                
                savePancingDB();
                await db.saveUser(user);
                
                return sock.sendMessage(jid, { text: `💸 Semua tangkapan dijual! Untung Bersih: *RM ${untung.toLocaleString()}*` }, { quoted: m });
            }

            if (cmd === 'jual_akuarium') {
                const ak = pData.akuarium;
                const indeks = parseInt(args[0]) - 1;
                
                if (isNaN(indeks) || !ak.ikan[indeks]) return sock.sendMessage(jid, { text: `❌ Nombor tak sah. Rujuk \`.akuarium\` dulu.` }, { quoted: m });

                const ikanJual = ak.ikan[indeks];
                user.wallet += ikanJual.harga;
                ak.ikan.splice(indeks, 1);
                
                savePancingDB();
                await db.saveUser(user);

                return sock.sendMessage(jid, { text: `💸 Awak lepaskan *${ikanJual.nama}* dari akuarium ke pasaran gelap dengan harga *RM ${ikanJual.harga.toLocaleString()}*!` }, { quoted: m });
            }

        } catch (err) {
            console.error("Mancing & Jala Mega Error:", err);
        }
    }
};

export { SAMPAH, IKAN_BIASA, IKAN_RARE, IKAN_MITOS };

