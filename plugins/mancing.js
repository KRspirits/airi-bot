import { catatSkor } from '../lib/turnamen.js';
import { cekRekod } from '../lib/rekod.js';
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
    { nama: 'Anchovy', harga: 500, buff: 'Tiada' }, { nama: 'Sardine', harga: 700, buff: 'Tiada' },
    { nama: 'Sucking Snail', harga: 900, buff: 'Tiada' }, { nama: 'Seabass', harga: 1100, buff: 'Tiada' },
    { nama: 'Grouper', harga: 1300, buff: 'Tiada' }, { nama: 'Scaled Sardine', harga: 1500, buff: 'Tiada' },
    { nama: 'White Seabass', harga: 1700, buff: 'Tiada' }, { nama: 'Mackerel', harga: 1900, buff: 'Tiada' },
    { nama: 'Yellow Scad', harga: 2100, buff: 'Tiada' }, { nama: 'Catfish', harga: 2200, buff: 'Tiada' },
    { nama: 'Croaker', harga: 2400, buff: 'Tiada' }, { nama: 'Black Grouper', harga: 2600, buff: 'Tiada' },
    { nama: 'Sumbo Snapper', harga: 2800, buff: 'Tiada' }, { nama: 'Croaker Grouper', harga: 3000, buff: 'Tiada' },
    { nama: 'Baung Catfish', harga: 3200, buff: 'Tiada' }, { nama: 'Queenfish', harga: 3400, buff: 'Tiada' },
    { nama: 'Kerisi Threadfin', harga: 3600, buff: 'Tiada' }, { nama: 'Frog Squid', harga: 3800, buff: 'Tiada' },
    { nama: 'Kedera Fish', harga: 4000, buff: 'Tiada' }, { nama: 'Red Snapper', harga: 4200, buff: 'Tiada' },
    { nama: 'Mangrove Crab', harga: 4400, buff: 'Tiada' }, { nama: 'Stingray', harga: 4600, buff: 'Tiada' },
    { nama: 'Tiger Grouper', harga: 4800, buff: 'Tiada' }, { nama: 'Mullet', harga: 5000, buff: 'Tiada' },
    { nama: 'Rock Seabass', harga: 5200, buff: 'Tiada' }, { nama: 'Board Croaker', harga: 5300, buff: 'Tiada' },
    { nama: 'Pale Snapper', harga: 5500, buff: 'Tiada' }, { nama: 'Snakehead', harga: 5700, buff: 'Tiada' },
    { nama: 'Mabong Fish', harga: 5900, buff: 'Tiada' }, { nama: 'Pangasius', harga: 6100, buff: 'Tiada' },
    { nama: 'Tuna', harga: 6300, buff: 'Tiada' }, { nama: 'White Pomfret', harga: 6500, buff: 'Tiada' },
    { nama: 'Black Tuna', harga: 6700, buff: 'Tiada' }, { nama: 'Pomfret', harga: 6900, buff: 'Tiada' },
    { nama: 'Pond Pomfret', harga: 7100, buff: 'Tiada' }, { nama: 'White Mullet', harga: 7300, buff: 'Tiada' },
    { nama: 'Black Tilapia', harga: 7500, buff: 'Tiada' }, { nama: 'Spanish Mackerel', harga: 7700, buff: 'Tiada' },
    { nama: 'Tilapia', harga: 7900, buff: 'Tiada' }, { nama: 'Nipah Crab', harga: 8100, buff: 'Tiada' },
    { nama: 'Sunoh Grouper', harga: 8300, buff: 'Tiada' }, { nama: 'Ember Grouper', harga: 8400, buff: 'Tiada' },
    { nama: 'Flower Snakehead', harga: 8600, buff: 'Tiada' }, { nama: 'Bujuk Fish', harga: 8800, buff: 'Tiada' },
    { nama: 'Red Grouper', harga: 9000, buff: 'Tiada' }, { nama: 'Snapper', harga: 9200, buff: 'Tiada' },
    { nama: 'Toman Snakehead', harga: 9400, buff: 'Tiada' }, { nama: 'Barracuda', harga: 9600, buff: 'Tiada' },
    { nama: 'Needlefish', harga: 9800, buff: 'Tiada' }, { nama: 'Ketuka Ray', harga: 10000, buff: 'Tiada' },
];

const IKAN_RARE = [
    { nama: 'Queen Mudskipper', harga: 50000, buff: 'Tiada' }, { nama: 'Golden Gerutu', harga: 55000, buff: 'Tiada' },
    { nama: 'Venomous Spiny Fish', harga: 60000, buff: 'Tiada' }, { nama: 'Poison Pufferfish', harga: 65000, buff: 'Tiada' },
    { nama: 'Giant Kelah', harga: 70000, buff: 'Tiada' }, { nama: 'Eyed Flatfish', harga: 76000, buff: 'Tiada' },
    { nama: 'Ghost Ray', harga: 81000, buff: 'Tiada' }, { nama: 'Blowgun Fish', harga: 86000, buff: 'Tiada' },
    { nama: 'Mossy Stone Crab', harga: 91000, buff: 'Tiada' }, { nama: 'Striped Tiger Grouper', harga: 96000, buff: 'Tiada' },
    { nama: 'Blue Lobster', harga: 101000, buff: '+2% Lulus Jenayah' }, { nama: 'Giant Kaloi', harga: 106000, buff: 'Tiada' },
    { nama: 'Royal Tiger Grouper', harga: 111000, buff: 'Tiada' }, { nama: 'Blue Mackerel', harga: 116000, buff: 'Tiada' },
    { nama: 'Lotus Flower Ray', harga: 121000, buff: 'Tiada' }, { nama: 'Royal Prawn', harga: 127000, buff: 'Tiada' },
    { nama: 'Sailfish', harga: 132000, buff: 'Tiada' }, { nama: 'Blazing Grouper', harga: 137000, buff: 'Tiada' },
    { nama: 'Black Electric Eel', harga: 142000, buff: 'Tiada' }, { nama: 'Swordfish', harga: 147000, buff: 'Tiada' },
    { nama: 'Star Ray', harga: 152000, buff: 'Tiada' }, { nama: 'Dragon Squid', harga: 157000, buff: 'Tiada' },
    { nama: 'Alaska King Crab', harga: 162000, buff: 'Tiada' }, { nama: 'Fierce Barracuda', harga: 167000, buff: 'Tiada' },
    { nama: 'Glass Flying Fish', harga: 172000, buff: 'Tiada' }, { nama: 'Bloody Reef Ray', harga: 178000, buff: '+5% Lulus Jenayah' },
    { nama: 'Dragon Grouper', harga: 183000, buff: '+RM1,000 Gaji' }, { nama: 'Giant Kurita Squid', harga: 188000, buff: '+RM1,000 Gaji Kerja' },
    { nama: 'Sawfish', harga: 193000, buff: '+RM1,500 Gaji' }, { nama: 'Giant Tapah', harga: 198000, buff: '+3% Lulus Jenayah' },
    { nama: 'Empurau', harga: 203000, buff: '+RM2,500 Gaji Kerja' }, { nama: 'Vampire Squid', harga: 208000, buff: '+4% Lulus Jenayah' },
    { nama: 'Red Kelah', harga: 213000, buff: '+RM1,500 Gaji' }, { nama: 'Crown Seahorse', harga: 218000, buff: '+RM2,000 Gaji' },
    { nama: 'Golden Turtle', harga: 223000, buff: '-5% Peluang Kantoi' }, { nama: 'Living Coral Reef', harga: 229000, buff: '+RM3,000 Gaji' },
    { nama: 'Royal Kaloi', harga: 234000, buff: 'Tiada' }, { nama: 'Blue Empurau', harga: 239000, buff: 'Tiada' },
    { nama: 'Pearl Grouper', harga: 244000, buff: 'Tiada' }, { nama: 'Golden Reef Crab', harga: 249000, buff: 'Tiada' },
    { nama: 'Moon Dragon Squid', harga: 254000, buff: 'Tiada' }, { nama: 'Invisible Ray', harga: 259000, buff: 'Tiada' },
    { nama: 'Fire Eel', harga: 264000, buff: 'Tiada' }, { nama: 'Rainbow Seahorse', harga: 269000, buff: 'Tiada' },
    { nama: 'Blue Dolphin Fish', harga: 274000, buff: 'Tiada' }, { nama: 'Royal Reef Turtle', harga: 280000, buff: 'Tiada' },
    { nama: 'Fire Flower Fish', harga: 285000, buff: 'Tiada' }, { nama: 'Giant Seabass', harga: 290000, buff: 'Tiada' },
    { nama: 'Blue Crystal Ray', harga: 295000, buff: 'Tiada' }, { nama: 'Ocean Shadow Shark', harga: 300000, buff: 'Tiada' },
];

const IKAN_MITOS = [
    { nama: 'Ruby-Eyed Ancient Turtle', harga: 2000000, buff: 'Tiada' }, { nama: 'Ancient Giant Turtle', harga: 2061000, buff: '-10% Peluang Kantoi' },
    { nama: 'Great White Shark', harga: 2122000, buff: '+15% Lulus Jenayah' }, { nama: 'Lost Mermaid', harga: 2184000, buff: '+RM20,000 Gaji Kerja' },
    { nama: 'Magma Sole', harga: 2245000, buff: '+18% Lulus Jenayah' }, { nama: 'Ancient Megalodon', harga: 2306000, buff: '+30% Lulus Jenayah' },
    { nama: 'Megamouth Shark', harga: 2367000, buff: '+RM25,000 Gaji Kerja' }, { nama: 'Iron Hammerhead Shark', harga: 2429000, buff: '+22% Lulus Jenayah' },
    { nama: 'Legendary Golden Fish', harga: 2490000, buff: '+20% Lulus Jenayah & Curi' }, { nama: 'Obsidian Sea Snake', harga: 2551000, buff: '+RM28,000 Gaji' },
    { nama: 'Golden-Scaled Sea Dragon', harga: 2612000, buff: 'Tiada' }, { nama: 'Blue Whale Fish', harga: 2673000, buff: '+18% Lulus Jenayah' },
    { nama: 'Coelacanth Relic', harga: 2735000, buff: '+25% Lulus Jenayah' }, { nama: 'Sapphire Manta Ray', harga: 2796000, buff: '+35% Lulus Jenayah' },
    { nama: 'Golden Kraken', harga: 2857000, buff: '+25% Lulus Jenayah' }, { nama: 'Giant Sea Dragon', harga: 2918000, buff: '+RM30,000 Gaji Kerja' },
    { nama: 'Full Moon Octopus', harga: 2980000, buff: 'Tiada' }, { nama: 'Star Orca', harga: 3041000, buff: '+RM35,000 Gaji' },
    { nama: 'Cosmic Squid', harga: 3102000, buff: '+RM40,000 Gaji' }, { nama: 'Current Guardian Leviathan', harga: 3163000, buff: '+RM50,000 Gaji Kerja' },
    { nama: 'Divine Glass Luck Fish', harga: 3224000, buff: 'Tiada' }, { nama: 'Atlantis Crab King', harga: 3286000, buff: '+RM45,000 Gaji' },
    { nama: 'Diamond Leatherback Turtle', harga: 3347000, buff: '-20% Peluang Kantoi' }, { nama: 'Black Mermaid Fish', harga: 3408000, buff: '+RM60,000 Gaji' },
    { nama: 'Fire Sea Dragon', harga: 3469000, buff: 'Tiada' }, { nama: 'Golden Mermaid', harga: 3531000, buff: 'Tiada' },
    { nama: 'Crystal Shark', harga: 3592000, buff: 'Tiada' }, { nama: 'Shadow Octopus', harga: 3653000, buff: 'Tiada' },
    { nama: 'Sea God Fish', harga: 3714000, buff: 'Tiada' }, { nama: 'Eternal Turtle', harga: 3776000, buff: 'Tiada' },
    { nama: 'Glass Sea Snake', harga: 3837000, buff: 'Tiada' }, { nama: 'Sea Eagle Bird', harga: 3898000, buff: 'Tiada' },
    { nama: 'Layered Silver Glass Fish', harga: 3959000, buff: 'Tiada' }, { nama: 'Crown Reef Seabass', harga: 4020000, buff: 'Tiada' },
    { nama: 'Emerald Scale Grouper', harga: 4082000, buff: 'Tiada' }, { nama: 'Eclipse Sail Fish', harga: 4143000, buff: 'Tiada' },
    { nama: 'Lightning Sea Mackerel', harga: 4204000, buff: 'Tiada' }, { nama: 'Tidal Moon Fish', harga: 4265000, buff: 'Tiada' },
    { nama: 'Blue Fire Barracuda', harga: 4327000, buff: 'Tiada' }, { nama: 'Giant Kelisa', harga: 4388000, buff: 'Tiada' },
    { nama: 'Silver Wave Fish', harga: 4449000, buff: 'Tiada' }, { nama: 'Crystal Fin Fish', harga: 4510000, buff: 'Tiada' },
    { nama: 'Golden Coral Flower Fish', harga: 4571000, buff: 'Tiada' }, { nama: 'Whirlpool Current Fish', harga: 4633000, buff: 'Tiada' },
    { nama: 'Iron Fang Grouper', harga: 4694000, buff: 'Tiada' }, { nama: 'Star Scad Fish', harga: 4755000, buff: 'Tiada' },
    { nama: 'Ocean Pearl Fish', harga: 4816000, buff: 'Tiada' }, { nama: 'Sea Horn Fish', harga: 4878000, buff: 'Tiada' },
    { nama: 'Obsidian Scale Fish', harga: 4939000, buff: 'Tiada' }, { nama: 'Vortex Rainbow Fish', harga: 5000000, buff: 'Tiada' },
];

const BELI_CMD = { beli_rod: 'rod', beli_reel: 'reel', beli_umpan: 'umpan', beli_jala: 'jala', beli_akuarium: 'akuarium' };

export const IKAN_LEGEND = [
    { nama: 'Blue Mist Fish', harga: 800000, buff: 'Tiada' }, { nama: 'Night Lightning Seabass', harga: 824000, buff: 'Tiada' },
    { nama: 'Fire Wave Fish', harga: 849000, buff: 'Tiada' }, { nama: 'Sari Taming Fish', harga: 873000, buff: 'Tiada' },
    { nama: 'Shining Little Whale Fish', harga: 898000, buff: 'Tiada' }, { nama: 'Eclipse Squid', harga: 922000, buff: 'Tiada' },
    { nama: 'Blue Glass Squid', harga: 947000, buff: 'Tiada' }, { nama: 'Black Current Octopus', harga: 971000, buff: 'Tiada' },
    { nama: 'Starfish Octopus', harga: 996000, buff: 'Tiada' }, { nama: 'Lava Squid', harga: 1020000, buff: 'Tiada' },
    { nama: 'Gem Octopus', harga: 1045000, buff: 'Tiada' }, { nama: 'Diamond Squid', harga: 1069000, buff: 'Tiada' },
    { nama: 'Silver Wave Octopus', harga: 1094000, buff: 'Tiada' }, { nama: 'Thunder Squid', harga: 1118000, buff: 'Tiada' },
    { nama: 'Purple Mist Octopus', harga: 1143000, buff: 'Tiada' }, { nama: 'Obsidian Reef Crab', harga: 1167000, buff: 'Tiada' },
    { nama: 'Blue Pearl Crab', harga: 1192000, buff: 'Tiada' }, { nama: 'Fire Prawn', harga: 1216000, buff: 'Tiada' },
    { nama: 'Night Crystal Shrimp', harga: 1241000, buff: 'Tiada' }, { nama: 'Golden Wave Crab', harga: 1265000, buff: 'Tiada' },
    { nama: 'Reef Flower Shrimp', harga: 1290000, buff: 'Tiada' }, { nama: 'Lava Stone Crab', harga: 1314000, buff: 'Tiada' },
    { nama: 'Deep Rainbow Shrimp', harga: 1339000, buff: 'Tiada' }, { nama: 'Eclipse Crab', harga: 1363000, buff: 'Tiada' },
    { nama: 'Mighty Reef Shrimp', harga: 1388000, buff: 'Tiada' }, { nama: 'Starry Ocean Turtle', harga: 1412000, buff: 'Tiada' },
    { nama: 'Lava Reef Turtle', harga: 1437000, buff: 'Tiada' }, { nama: 'Blue Crystal Turtle', harga: 1461000, buff: 'Tiada' },
    { nama: 'Eclipse Tortoise', harga: 1486000, buff: 'Tiada' }, { nama: 'Pearl Vortex Turtle', harga: 1510000, buff: 'Tiada' },
    { nama: 'Mist Dolphin', harga: 1535000, buff: 'Tiada' }, { nama: 'Blue Shadow Whale', harga: 1559000, buff: 'Tiada' },
    { nama: 'Thunder Sea Snake', harga: 1584000, buff: 'Tiada' }, { nama: 'Deep Crystal Eel', harga: 1608000, buff: 'Tiada' },
    { nama: 'Fire Seahorse', harga: 1633000, buff: 'Tiada' }, { nama: 'Glowing Golden Coral', harga: 1657000, buff: 'Tiada' },
    { nama: 'Blue Crystal Anemone', harga: 1682000, buff: 'Tiada' }, { nama: 'Thunder Coral Flower', harga: 1706000, buff: 'Tiada' },
    { nama: 'Legend Fire Coral', harga: 1731000, buff: 'Tiada' }, { nama: 'Eternal Rainbow Reef', harga: 1755000, buff: 'Tiada' },
    { nama: 'Eclipse Anemone', harga: 1780000, buff: 'Tiada' }, { nama: 'Night Pearl Coral', harga: 1804000, buff: 'Tiada' },
    { nama: 'Glowing Sea Moss', harga: 1829000, buff: 'Tiada' }, { nama: 'Silver Seaweed', harga: 1853000, buff: 'Tiada' },
    { nama: 'Obsidian Coral', harga: 1878000, buff: 'Tiada' }, { nama: 'Sea Firefly Fish', harga: 1902000, buff: 'Tiada' },
    { nama: 'Deep Lantern Fish', harga: 1927000, buff: 'Tiada' }, { nama: 'Blue Glow Fish', harga: 1951000, buff: 'Tiada' },
    { nama: 'Shining Star Fish', harga: 1976000, buff: 'Tiada' }, { nama: 'Night Torch Fish', harga: 2000000, buff: 'Tiada' },
];

export const IKAN_SECRET = [
    { nama: 'Cosmic Crystal Dragon', harga: 5000000, buff: 'Tiada' }, { nama: 'Shadowless Shark', harga: 5102000, buff: 'Tiada' },
    { nama: 'Time God Fish', harga: 5204000, buff: 'Tiada' }, { nama: 'Whispering Leviathan', harga: 5306000, buff: 'Tiada' },
    { nama: 'Cosmos Eternal Mermaid', harga: 5408000, buff: 'Tiada' }, { nama: 'Eyeless Squid', harga: 5510000, buff: 'Tiada' },
    { nama: 'Dimension Octopus', harga: 5612000, buff: 'Tiada' }, { nama: 'Black Sun Fish', harga: 5714000, buff: 'Tiada' },
    { nama: 'Thousand-Age Turtle', harga: 5816000, buff: 'Tiada' }, { nama: 'Starry Kraken', harga: 5918000, buff: 'Tiada' },
    { nama: 'Last Star Fish', harga: 6020000, buff: 'Tiada' }, { nama: 'Seven Seas Fish', harga: 6122000, buff: 'Tiada' },
    { nama: 'Eternal Deep Secret Fish', harga: 6224000, buff: 'Tiada' }, { nama: 'Dark Blue Ocean Dragon', harga: 6327000, buff: 'Tiada' },
    { nama: 'Eternal Wave Bird', harga: 6429000, buff: 'Tiada' }, { nama: 'Silver Doomsday Fish', harga: 6531000, buff: 'Tiada' },
    { nama: 'Black Moon Crown Fish', harga: 6633000, buff: 'Tiada' }, { nama: 'Cosmos Gem Turtle', harga: 6735000, buff: 'Tiada' },
    { nama: 'Eternal Emerald Fish', harga: 6837000, buff: 'Tiada' }, { nama: 'Ancient Mist Shark', harga: 6939000, buff: 'Tiada' },
    { nama: 'Ocean Mirror Fish', harga: 7041000, buff: 'Tiada' }, { nama: 'Star Crown Octopus', harga: 7143000, buff: 'Tiada' },
    { nama: 'Deep Key Fish', harga: 7245000, buff: 'Tiada' }, { nama: 'Endless Ocean Dragon', harga: 7347000, buff: 'Tiada' },
    { nama: 'Black Crystal Mermaid', harga: 7449000, buff: 'Tiada' }, { nama: 'Cosmic Fire Fish', harga: 7551000, buff: 'Tiada' },
    { nama: 'Lunar Eclipse Leviathan', harga: 7653000, buff: 'Tiada' }, { nama: 'Spinning Time Fish', harga: 7755000, buff: 'Tiada' },
    { nama: 'Mighty Cosmos Squid', harga: 7857000, buff: 'Tiada' }, { nama: 'Ocean Invisible Fish', harga: 7959000, buff: 'Tiada' },
    { nama: 'Eternal Ruby Fish', harga: 8061000, buff: 'Tiada' }, { nama: 'Black Star Turtle', harga: 8163000, buff: 'Tiada' },
    { nama: 'Sunken Moon Shark', harga: 8265000, buff: 'Tiada' }, { nama: 'Ocean Soul Fish', harga: 8367000, buff: 'Tiada' },
    { nama: 'Ancient Time Octopus', harga: 8469000, buff: 'Tiada' }, { nama: 'Sea Floor Wind Fish', harga: 8571000, buff: 'Tiada' },
    { nama: 'Night Blue Crystal Dragon', harga: 8673000, buff: 'Tiada' }, { nama: 'Cosmos Rain Fish', harga: 8776000, buff: 'Tiada' },
    { nama: 'Ancient Mist Turtle', harga: 8878000, buff: 'Tiada' }, { nama: 'Eternal Wave Fish', harga: 8980000, buff: 'Tiada' },
    { nama: 'Cosmic Light Fish', harga: 9082000, buff: 'Tiada' }, { nama: 'Star Crystal Shark', harga: 9184000, buff: 'Tiada' },
    { nama: 'Deep Painting Fish', harga: 9286000, buff: 'Tiada' }, { nama: 'Black Eternal Mermaid', harga: 9388000, buff: 'Tiada' },
    { nama: 'Ocean Crown Fish', harga: 9490000, buff: 'Tiada' }, { nama: 'Cosmic Mist Octopus', harga: 9592000, buff: 'Tiada' },
    { nama: 'Ocean Star Dragon', harga: 9694000, buff: 'Tiada' }, { nama: 'Deep Clock Fish', harga: 9796000, buff: 'Tiada' },
    { nama: 'Seven Star Turtle', harga: 9898000, buff: 'Tiada' }, { nama: 'Ocean Destiny Fish', harga: 10000000, buff: 'Tiada' },
];

export const IKAN_FOSSIL = [
    { nama: 'Inlaid Jeweled Fish', harga: 10000000, buff: 'Tiada' }, { nama: 'Carbon-Scaled Fish', harga: 10306000, buff: 'Tiada' },
    { nama: 'Ancient Footprint-Fish', harga: 10612000, buff: 'Tiada' }, { nama: 'Stone-Striped Fish', harga: 10918000, buff: 'Tiada' },
    { nama: 'Mossy Ancient Fish', harga: 11224000, buff: 'Tiada' }, { nama: 'Stone-Horned Fish', harga: 11531000, buff: 'Tiada' },
    { nama: 'Ancient Centipede-Fish', harga: 11837000, buff: 'Tiada' }, { nama: 'Fossil Batfish', harga: 12143000, buff: 'Tiada' },
    { nama: 'Bone-Fin Fish', harga: 12449000, buff: 'Tiada' }, { nama: 'Ancient Stone Shard Fish', harga: 12755000, buff: 'Tiada' },
    { nama: 'Old Emerald Stone Fish', harga: 13061000, buff: 'Tiada' }, { nama: 'Black Jet Stone Fish', harga: 13367000, buff: 'Tiada' },
    { nama: 'Rocky Prehistoric Stingray', harga: 13673000, buff: 'Tiada' }, { nama: 'Fossil Flower Fish', harga: 13980000, buff: 'Tiada' },
    { nama: 'Carved Tribal Stone Fish', harga: 14286000, buff: 'Tiada' }, { nama: 'Stone Wave Fish', harga: 14592000, buff: 'Tiada' },
    { nama: 'Layered Sedimentary Rock Fish', harga: 14898000, buff: 'Tiada' }, { nama: 'Ancient Shelled Fish', harga: 15204000, buff: 'Tiada' },
    { nama: 'Sand-Glittering Ancient Fish', harga: 15510000, buff: 'Tiada' }, { nama: 'Old Sandstone Fish', harga: 15816000, buff: 'Tiada' },
    { nama: 'Winged Prehistoric Fish', harga: 16122000, buff: 'Tiada' }, { nama: 'Fossil Moss Fish', harga: 16429000, buff: 'Tiada' },
    { nama: 'Ancient Skeleton Fish', harga: 16735000, buff: 'Tiada' }, { nama: 'Stone-Eyed Fish', harga: 17041000, buff: 'Tiada' },
    { nama: 'Mysterious Nameless Shadow Fossil Fish', harga: 17347000, buff: 'Tiada' }, { nama: 'Ancient Trilobite Fish', harga: 17653000, buff: 'Tiada' },
    { nama: 'Stone Ammonite Fish', harga: 17959000, buff: 'Tiada' }, { nama: 'Ancient Coelacanth', harga: 18265000, buff: 'Tiada' },
    { nama: 'Prehistoric Armored Dunkleosteus Fish', harga: 18571000, buff: 'Tiada' }, { nama: 'Spiny Prehistoric Shark', harga: 18878000, buff: 'Tiada' },
    { nama: 'Limestone-Scaled Fish', harga: 19184000, buff: 'Tiada' }, { nama: 'Fossil Bone Fish', harga: 19490000, buff: 'Tiada' },
    { nama: 'Rocky Prehistoric Crab', harga: 19796000, buff: 'Tiada' }, { nama: 'Fossil Prehistoric Shrimp', harga: 20102000, buff: 'Tiada' },
    { nama: 'Scaled Prehistoric Turtle Fish', harga: 20408000, buff: 'Tiada' }, { nama: 'Prehistoric Sabertooth Fish', harga: 20714000, buff: 'Tiada' },
    { nama: 'Old Stone Stingray', harga: 21020000, buff: 'Tiada' }, { nama: 'Amber-Scaled Fish', harga: 21327000, buff: 'Tiada' },
    { nama: 'Ancient Resin Fish', harga: 21633000, buff: 'Tiada' }, { nama: 'Old Coral-Scaled Fish', harga: 21939000, buff: 'Tiada' },
    { nama: 'Ancient Mud Fish', harga: 22245000, buff: 'Tiada' }, { nama: 'Ancient Iron-Jaw Fish', harga: 22551000, buff: 'Tiada' },
    { nama: 'Glowing Stone Fish', harga: 22857000, buff: 'Tiada' }, { nama: 'Green Fossil-Fin Fish', harga: 23163000, buff: 'Tiada' },
    { nama: 'Horned Ancient Fish', harga: 23469000, buff: 'Tiada' }, { nama: 'Golden Ammonite Fish', harga: 23776000, buff: 'Tiada' },
    { nama: 'Ancient Serrated Sawtooth Fish', harga: 24082000, buff: 'Tiada' }, { nama: 'Old Ocean Stone Fish', harga: 24388000, buff: 'Tiada' },
    { nama: 'Ancient Crystal Fish', harga: 24694000, buff: 'Tiada' }, { nama: 'Stone Egg Fish', harga: 25000000, buff: 'Tiada' },
];

export const IKAN_UNCOMMON = [
    { nama: 'Green Moss Squid', harga: 10000, buff: 'Tiada' }, { nama: 'Pandan Scad', harga: 11000, buff: 'Tiada' },
    { nama: 'Green Gourami', harga: 11000, buff: 'Tiada' }, { nama: 'Leaf Threadfin', harga: 12000, buff: 'Tiada' },
    { nama: 'Emerald Mullet', harga: 12000, buff: 'Tiada' }, { nama: 'Green Queenfish', harga: 13000, buff: 'Tiada' },
    { nama: 'Leaf Mackerel', harga: 14000, buff: 'Tiada' }, { nama: 'Moss Grouper', harga: 14000, buff: 'Tiada' },
    { nama: 'Sprout Pomfret', harga: 15000, buff: 'Tiada' }, { nama: 'Green Mackerel', harga: 16000, buff: 'Tiada' },
    { nama: 'Emerald Scad', harga: 16000, buff: 'Tiada' }, { nama: 'Moss Flatfish', harga: 17000, buff: 'Tiada' },
    { nama: 'Pandan Ray', harga: 17000, buff: 'Tiada' }, { nama: 'Moss Catfish', harga: 18000, buff: 'Tiada' },
    { nama: 'Green Snakehead', harga: 19000, buff: 'Tiada' }, { nama: 'Leaf Tilapia', harga: 19000, buff: 'Tiada' },
    { nama: 'Emerald Snakehead', harga: 20000, buff: 'Tiada' }, { nama: 'Sprout Snapper', harga: 20000, buff: 'Tiada' },
    { nama: 'Leaf Seabass', harga: 21000, buff: 'Tiada' }, { nama: 'Green Croaker', harga: 22000, buff: 'Tiada' },
    { nama: 'Moss Mabong', harga: 22000, buff: 'Tiada' }, { nama: 'Pandan Sardine', harga: 23000, buff: 'Tiada' },
    { nama: 'Emerald Anchovy', harga: 23000, buff: 'Tiada' }, { nama: 'Sprout Pangasius', harga: 24000, buff: 'Tiada' },
    { nama: 'Green Kedera', harga: 25000, buff: 'Tiada' }, { nama: 'Moss Bujuk', harga: 25000, buff: 'Tiada' },
    { nama: 'Leaf Barracuda', harga: 26000, buff: 'Tiada' }, { nama: 'Emerald Needlefish', harga: 27000, buff: 'Tiada' },
    { nama: 'Pandan Grouper', harga: 27000, buff: 'Tiada' }, { nama: 'Sprout Red Snapper', harga: 28000, buff: 'Tiada' },
    { nama: 'Moss Threadfin', harga: 28000, buff: 'Tiada' }, { nama: 'Emerald Pomfret', harga: 29000, buff: 'Tiada' },
    { nama: 'Sprout Mackerel', harga: 30000, buff: 'Tiada' }, { nama: 'Moss Scad', harga: 30000, buff: 'Tiada' },
    { nama: 'Pandan Mackerel', harga: 31000, buff: 'Tiada' }, { nama: 'Emerald Catfish', harga: 31000, buff: 'Tiada' },
    { nama: 'Leaf Sembilang', harga: 32000, buff: 'Tiada' }, { nama: 'Moss Parang', harga: 33000, buff: 'Tiada' },
    { nama: 'Green Pinjal', harga: 33000, buff: 'Tiada' }, { nama: 'Pandan Lampam', harga: 34000, buff: 'Tiada' },
    { nama: 'Sprout Sebarau', harga: 34000, buff: 'Tiada' }, { nama: 'Emerald Kaci', harga: 35000, buff: 'Tiada' },
    { nama: 'Moss Mudskipper', harga: 36000, buff: 'Tiada' }, { nama: 'Leaf Pelitup', harga: 36000, buff: 'Tiada' },
    { nama: 'Green Terubok', harga: 37000, buff: 'Tiada' }, { nama: 'Pandan Shrimp', harga: 38000, buff: 'Tiada' },
    { nama: 'Green Moss Crab', harga: 38000, buff: 'Tiada' }, { nama: 'Emerald Leaf Crab', harga: 39000, buff: 'Tiada' },
    { nama: 'Pandan Squid', harga: 39000, buff: 'Tiada' }, { nama: 'Emerald Moss Shrimp', harga: 40000, buff: 'Tiada' },
];

export const IKAN_EPIC = [
    { nama: 'Pearl Reef Turtle', harga: 300000, buff: 'Tiada' }, { nama: 'Deep Giant Squid', harga: 310000, buff: 'Tiada' },
    { nama: 'Crystal Stone Crab', harga: 320000, buff: 'Tiada' }, { nama: 'Silk Reef Shrimp', harga: 331000, buff: 'Tiada' },
    { nama: 'Moon Seahorse', harga: 341000, buff: 'Tiada' }, { nama: 'Glass Ocean Shark', harga: 351000, buff: 'Tiada' },
    { nama: 'Shadow Reef Ray', harga: 361000, buff: 'Tiada' }, { nama: 'Moss Stone Octopus', harga: 371000, buff: 'Tiada' },
    { nama: 'Ocean Kaloi', harga: 382000, buff: 'Tiada' }, { nama: 'Reef Goddess Mermaid', harga: 392000, buff: 'Tiada' },
    { nama: 'Deep Pearl Snail', harga: 402000, buff: 'Tiada' }, { nama: 'Ancient Starfish', harga: 412000, buff: 'Tiada' },
    { nama: 'Bay God Fish', harga: 422000, buff: 'Tiada' }, { nama: 'Deep Ocean Clam', harga: 433000, buff: 'Tiada' },
    { nama: 'Ocean Glass Fish', harga: 443000, buff: 'Tiada' }, { nama: 'Eternal Reef Turtle', harga: 453000, buff: 'Tiada' },
    { nama: 'Deep Swordfish', harga: 463000, buff: 'Tiada' }, { nama: 'Ocean Stone Squid', harga: 473000, buff: 'Tiada' },
    { nama: 'God Reef Crab', harga: 484000, buff: 'Tiada' }, { nama: 'Sea Dragon Fish', harga: 494000, buff: 'Tiada' },
    { nama: 'Glorious Reef Snail', harga: 504000, buff: 'Tiada' }, { nama: 'Deep Seahorse', harga: 514000, buff: 'Tiada' },
    { nama: 'Bay Pearl Shrimp', harga: 524000, buff: 'Tiada' }, { nama: 'God Dolphin Fish', harga: 535000, buff: 'Tiada' },
    { nama: 'Ocean Stone Turtle', harga: 545000, buff: 'Tiada' }, { nama: 'God Reef Octopus', harga: 555000, buff: 'Tiada' },
    { nama: 'Goddess Reef Ray', harga: 565000, buff: 'Tiada' }, { nama: 'Ocean God Shark', harga: 576000, buff: 'Tiada' },
    { nama: 'Deep Pearl Crab', harga: 586000, buff: 'Tiada' }, { nama: 'Glorious Reef Squid', harga: 596000, buff: 'Tiada' },
    { nama: 'Bay Light Fish', harga: 606000, buff: 'Tiada' }, { nama: 'Goddess Starfish', harga: 616000, buff: 'Tiada' },
    { nama: 'Ocean God Clam', harga: 627000, buff: 'Tiada' }, { nama: 'Reef Goddess Fish', harga: 637000, buff: 'Tiada' },
    { nama: 'Glorious Deep Turtle', harga: 647000, buff: 'Tiada' }, { nama: 'God Stone Shrimp', harga: 657000, buff: 'Tiada' },
    { nama: 'God Glass Fish', harga: 667000, buff: 'Tiada' }, { nama: 'Stone Ocean Mermaid', harga: 678000, buff: 'Tiada' },
    { nama: 'Bay Crystal Snail', harga: 688000, buff: 'Tiada' }, { nama: 'Reef Dragon Fish', harga: 698000, buff: 'Tiada' },
    { nama: 'God Pearl Octopus', harga: 708000, buff: 'Tiada' }, { nama: 'Glorious Seahorse', harga: 718000, buff: 'Tiada' },
    { nama: 'Ocean Goddess Crab', harga: 729000, buff: 'Tiada' }, { nama: 'Goddess Reef Shark', harga: 739000, buff: 'Tiada' },
    { nama: 'Glorious Ray Fish', harga: 749000, buff: 'Tiada' }, { nama: 'Bay God Turtle', harga: 759000, buff: 'Tiada' },
    { nama: 'Ocean Goddess Squid', harga: 769000, buff: 'Tiada' }, { nama: 'Glorious Starfish', harga: 780000, buff: 'Tiada' },
    { nama: 'Deep Clam Fish', harga: 790000, buff: 'Tiada' }, { nama: 'Ocean God Shrimp', harga: 800000, buff: 'Tiada' },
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
                const halamanNo = parseInt(args?.[0]);
                const pages = {1:['rod'],2:['reel'],3:['umpan','jala'],4:['akuarium']};
                const tajuk = {1:'🎣 JORAN',2:'⚙️ REEL',3:'🪱 UMPAN & 🕸️ JALA',4:'🐠 AKUARIUM'};
                const tier = {1:'Boleh pancing: Rare ke atas. Luck joran tinggi naikkan peluang Legend & Secret.',2:'Reel tambah saiz ikan, bukan tier. Semua tier boleh dipancing.',3:'Umpan tambah peluang Rare & Legend. Jala tangkap banyak ikan, semua tier.',4:'Akuarium simpan ikan & tambah Luck Legend/Secret.'};
                if (pages[halamanNo]) {
                    const gambar = await renderKedai(pages[halamanNo]);
                    return sock.sendMessage(jid, { image: gambar, caption: `🛒 *${tajuk[halamanNo]}* (halaman ${halamanNo}/4)\n${tier[halamanNo]}\n\nBeli: \`.beli_${pages[halamanNo][0]} [no]\`` }, { quoted: m });
                }
                const gambar = await renderKedai();
                return sock.sendMessage(jid, {
                    image: gambar,
                    caption: '🛒 *Cara beli:* `.beli_rod [no]` · `.beli_reel [no]` · `.beli_umpan [no]` · `.beli_jala [no]` · `.beli_akuarium [no]`\n📄 Tengok ikut halaman: `.kedai_pancing 1` hingga `4`',
                }, { quoted: m });
            }

            if (cmd === 'beli_pancing' || BELI_CMD[cmd]) {
                const kategori = BELI_CMD[cmd] || args[0]?.toLowerCase();
                const id = BELI_CMD[cmd] ? args[0] : args[1];
                if (!['rod', 'reel', 'umpan', 'jala', 'akuarium'].includes(kategori) || !id) return sock.sendMessage(jid, { text: `❌ Format: \`.beli_pancing [rod/reel/umpan/jala/akuarium] [nombor]\`` }, { quoted: m });
                
                const item = KEDAI[kategori][id];
                if (!item) return sock.sendMessage(jid, { text: `❌ Kod nombor tak wujud dalam kedai.` }, { quoted: m });
                const perluLv = KEDAI_LV[kategori]?.[id] || 1;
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
                const evKod = activeEvent()?.code;
                const evLegend = evKod === 'HUJAN_METEOR' ? 0.04 : 0; // event: Hujan Meteor Laut
                const evEpic = evKod === 'MALAM_MISTIK' ? 0.03 : 0;   // event: Malam Mistik
                const T_FOSSIL = 0.0005;                       // fosil: 0.02% (lebih rendah dari Secret)
                const T_SECRET = T_FOSSIL + 0.002 + luckAll * 0.02;
                const T_MITOS = T_SECRET + 0.008 + tide + Math.min(0.01, bufMitos); // luck mythic max +1%
                const T_LEGEND = T_MITOS + 0.03 + luckAll * 0.3 + evLegend;
                const T_EPIC = T_LEGEND + 0.03 + luckAll * 0.1 + evEpic;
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
                if (pData.rod?.bahaya && Math.random() < 0.02) { // joran racun: polis boleh kesan
                    user.jail = { status: true, release_at: Date.now() + 30 * 60 * 1000 };
                    db.saveUser(user).catch(() => {});
                    sock.sendMessage(jid, { text: '🚨 Joran racun tu dikesan polis! Awak masuk lokap 30 minit.' }).catch(() => {});
                }
                cekRekod(ikanDapat, user.name, rarity).catch(() => {});
                catatSkor(senderId, user.name, ikanDapat?.harga).catch(() => {});
                (rarity === 'secret' || rarity === 'fossil') && sock.sendMessage(jid, { text: `🚨 ${user.name || 'Seseorang'} baru tangkap ikan ${rarity.toUpperCase()}! Tahniah!` }).catch(() => {});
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
                    const jFossil = 0.0005, jSecret = jFossil + 0.002 + (pData.jala.bonus_secret || 0) + luckJala * 0.02, jMitos = jSecret + 0.008 + Math.min(0.01, pData.jala.bonus_mitos || 0), jLegend = jMitos + 0.03 + (pData.jala.bonus_legend || 0) + luckJala * 0.3, jEpic = jLegend + 0.03 + luckJala * 0.1, jRare = jEpic + 0.12 + Math.min(0.02, pData.jala.bonus_rare || 0) + (pData.rod?.buff_luck || 0) * 0.1, jUncommon = jRare + 0.20, jBiasa = jUncommon + 0.44;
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

