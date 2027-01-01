import * as store from './store.js';
import { freshUser } from './database.js';
import { pancingDB, savePancingDB } from '../plugins/mancing.js';
import { networth } from './util.js';

// Liga mingguan: ranking ikut PERTAMBAHAN aset sejak musim bermula (adil untuk pemain baru).

// 🗓️ TEMA SEASON IKUT BULAN (boleh tukar nama ikut kehendak)
export const SEASON_TEMA = {
    1: 'New Year Awakening', 2: 'Lunar Fortune', 3: 'Ramadan Blessings',
    4: 'Raya Celebration', 5: 'Festival of Peace', 6: 'Harvest Legacy',
    7: 'Ocean Expedition', 8: 'Merdeka Revolution', 9: 'Unity of Nations',
    10: 'Halloween Nightmare', 11: 'Festival of Lights', 12: 'Winter Wonderland',
};
export const temaBulan = m => SEASON_TEMA[m] || 'Musim Baru';
// Nombor season: Januari 2027 = Season 1 (ikut katalog Season 1: Welcome 2027)
export const nomborSeason = (y, m) => (y - 2027) * 12 + m;
export const labelSeason = (y, m) => `Season ${nomborSeason(y, m)} : ${temaBulan(m)}`;

// 🎯 TASK SEASON (susah): tangkap 5 ikan Secret atau Fosil dalam satu season.
// Yang berjaya dapat badge & hadiah yang dibayar pada awal season seterusnya.
// 🎯 12 TASK SEASON (satu setiap bulan 2027). Setiap season hanya ada satu task, dan task berbeza setiap bulan.
// metric = kunci kiraan tangkapan (season_<tier>); jumlah semua kunci mesti sampai target.
export const TASK_BULAN = [
    { bulan: 'Januari', desc: 'Tangkap 15 ikan Mythic, Secret atau Fosil', metric: ['season_mitos', 'season_secret', 'season_fossil'], target: 15, hadiah: 200000000, badge: 'Pemburu Januari' },
    { bulan: 'Februari', desc: 'Tangkap 25 ikan Epic atau Legend', metric: ['season_epic', 'season_legend'], target: 25, hadiah: 150000000, badge: 'Pemburu Februari' },
    { bulan: 'Mac', desc: 'Tangkap 30 ikan Legend', metric: ['season_legend'], target: 30, hadiah: 200000000, badge: 'Pemburu Mac' },
    { bulan: 'April', desc: 'Tangkap 10 ikan Secret', metric: ['season_secret'], target: 10, hadiah: 250000000, badge: 'Pemburu April' },
    { bulan: 'Mei', desc: 'Tangkap 40 ikan Epic', metric: ['season_epic'], target: 40, hadiah: 120000000, badge: 'Pemburu Mei' },
    { bulan: 'Jun', desc: 'Tangkap 8 ikan Fosil', metric: ['season_fossil'], target: 8, hadiah: 300000000, badge: 'Pemburu Jun' },
    { bulan: 'Julai', desc: 'Tangkap 50 ikan Rare ke atas', metric: ['season_rare', 'season_epic', 'season_legend', 'season_mitos', 'season_secret', 'season_fossil'], target: 50, hadiah: 100000000, badge: 'Pemburu Julai' },
    { bulan: 'Ogos', desc: 'Tangkap 20 ikan Mythic', metric: ['season_mitos'], target: 20, hadiah: 220000000, badge: 'Pemburu Ogos' },
    { bulan: 'September', desc: 'Tangkap 150 ikan sebarang', metric: ['season_total'], target: 150, hadiah: 150000000, badge: 'Pemburu September' },
    { bulan: 'Oktober', desc: 'Tangkap 40 ikan Legend ke atas', metric: ['season_legend', 'season_mitos', 'season_secret', 'season_fossil'], target: 40, hadiah: 180000000, badge: 'Pemburu Oktober' },
    { bulan: 'November', desc: 'Tangkap 250 ikan sebarang', metric: ['season_total'], target: 250, hadiah: 100000000, badge: 'Pemburu November' },
    { bulan: 'Disember', desc: 'Tangkap 12 ikan Secret atau Fosil', metric: ['season_secret', 'season_fossil'], target: 12, hadiah: 300000000, badge: 'Pemburu Disember' },
];
export const taskBulan = m => TASK_BULAN[(m - 1 + 12) % 12];

export const REWARDS = [100000, 50000, 25000];
async function load() { const s = await store.get('season', 'base', null); return s ? JSON.parse(s) : { t: Date.now(), nets: {} }; }
const save = b => store.set('season', 'base', JSON.stringify(b));

export async function standings(users) {
    const b = await load(); let changed = false;
    for (const u of users) if (b.nets[u.id] === undefined) { b.nets[u.id] = networth(u); changed = true; }
    if (changed) await save(b);
    return users.map(u => ({ id: u.id, name: u.name, gain: networth(u) - b.nets[u.id] })).sort((a, c) => c.gain - a.gain);
}
export async function endSeason(db) {
    const users = await db.getAllUsers(), st = await standings(users), winners = [];
    for (let i = 0; i < REWARDS.length; i++) {
        const w = st[i]; if (!w || w.gain <= 0) break;
        const u = users.find(x => x.id === w.id); u.wallet = (u.wallet || 0) + REWARDS[i];
        if (i === 0 && !u.badges.includes('Juara Musim')) u.badges.push('Juara Musim');
        await db.saveUser(u); winners.push({ ...w, reward: REWARDS[i] });
    }
    const b = { t: Date.now(), nets: {} };
    for (const u of await db.getAllUsers()) b.nets[u.id] = networth(u);
    await save(b);
    // Simpan sejarah musim (20 musim terakhir) supaya pemenang lama tak hilang
    const sejarah = await seasonHistory();
    sejarah.unshift({ t: Date.now(), winners: winners.map(w => ({ name: w.name, gain: w.gain, reward: w.reward })), top: st.slice(0, 3).map(w => ({ name: w.name, gain: w.gain })) });
    await store.set('season', 'history', sejarah.slice(0, 20));
    return { winners, top: st.slice(0, 5), semua: st };
}

export async function seasonHistory() {
    const h = await store.get('season', 'history', []);
    return Array.isArray(h) ? h : [];
}

// RESET SEASON PENUH: kosongkan semua progres pemain (duit, bank, inventori, kenderaan, koleksi ikan).
// Pemenang top 3 dapat badge kekal untuk musim ni. Sejarah disimpan sebagai ringkasan.
// Nombor musim semasa. Season 0 = pra-musim (tak masuk Hall of Fame, tak beri lencana).
export async function getNomorMusim() {
    const n = await store.get('season', 'nomor', 0);
    return Number(n) || 0;
}

// Bulan & tahun semasa (waktu Malaysia)
function bulanSemasa() {
    const parts = new Intl.DateTimeFormat('en-CA', { timeZone: 'Asia/Kuala_Lumpur', year: 'numeric', month: '2-digit' }).formatToParts(new Date());
    return { y: Number(parts.find(p => p.type === 'year').value), m: Number(parts.find(p => p.type === 'month').value) };
}
// Nama season yang tamat (bulan sebelum) untuk badge
const temaTamat = m => SEASON_TEMA[((m + 10) % 12) + 1] || 'Season';

export async function wipeSeason(db) {
    const users = await db.getAllUsers();
    // 💾 Backup dulu sebelum apa-apa dipadam (supaya reset tersilap boleh dipulihkan)
    await store.set('season', 'backup_' + Date.now(), JSON.stringify({ t: Date.now(), users, pancing: pancingDB })).catch(() => {});
    const st = await standings(users);
    const { y, m } = bulanSemasa();
    const musimBaru = nomorSeason(y, m);            // Season ikut bulan semasa (Jan 2027 = 1)
    const musimTamat = musimBaru - 1;                // Season yang baru tamat
    const berkira = musimTamat >= 1;               // Season 0 tak dikira
    const top = st.filter(w => w.gain > 0).slice(0, 3);

    if (berkira) {
        const sejarah = await seasonHistory();
        sejarah.unshift({
            t: Date.now(), musim: musimTamat, reset: true,
            winners: top.map(w => ({ name: w.name, gain: w.gain, reward: 0 })),
            top: st.slice(0, 3).map(w => ({ name: w.name, gain: w.gain })),
        });
        await store.set('season', 'history', sejarah.slice(0, 20));
    }

    // Lencana: Finisher untuk semua yang aktif, Champion/2nd/3rd untuk top 3
    const tema = temaTamat(m);
    const label = ['Champion', '2nd Place', '3rd Place'];
    const badgeById = new Map(top.map((w, i) => [w.id, `${label[i]} ${tema}`]));
    const finisher = new Set(st.filter(w => w.gain > 0).map(w => w.id));
    for (const u of users) {
        const kekal = Array.isArray(u.badges) ? [...u.badges] : [];
        if (berkira && finisher.has(u.id) && !kekal.includes(`Finisher ${tema}`)) kekal.push(`Finisher ${tema}`);
        const tkPrev = taskBulan(m === 1 ? 12 : m - 1);   // task bulan yang baru tamat
        const jumlahTugas = tkPrev.metric.reduce((x, k) => x + Number(u.stats?.[k] || 0), 0);
        const tugas = jumlahTugas >= tkPrev.target;
        if (berkira && tugas && !kekal.includes(tkPrev.badge)) kekal.push(tkPrev.badge);
        const b = badgeById.get(u.id);
        if (berkira && b && !kekal.includes(b)) kekal.push(b);
        const baru = freshUser(u.id, u.name);
        for (const k of Object.keys(baru.stats || {})) if (k.startsWith('season_')) delete baru.stats[k];
        baru.wallet = berkira && tugas ? tkPrev.hadiah : 0; // hadiah task dibayar season seterusnya
        baru.badges = kekal;
        baru.title = u.title && kekal.includes(u.title) ? u.title : null;
        await db.saveUser(baru);
    }

    for (const k of Object.keys(pancingDB)) delete pancingDB[k];
    await savePancingDB();
    await store.set('season', 'base', JSON.stringify({ t: Date.now(), nets: {} }));
    await store.set('season', 'nomor', musimBaru);
    return { musim: musimBaru, tamat: musimTamat, berkira, winners: top.map(w => ({ name: w.name, gain: w.gain })), users: users.length };
}

// Tetapkan nombor musim (owner). Dipakai untuk betulkan kiraan selepas reset tersilap.
export async function setNomorMusim(n) { await store.set('season', 'nomor', Number(n)); }

// Umum musim baru dengan banner PDF + label "Season N : Nama" (bulan & tahun dari waktu Malaysia).
export async function umumMusimBaru(sock, jid, { lines = [], footerText = '' } = {}) {
    const parts = new Intl.DateTimeFormat('en-CA', { timeZone: 'Asia/Kuala_Lumpur', year: 'numeric', month: '2-digit' }).formatToParts(new Date());
    const y = Number(parts.find(p => p.type === 'year').value), m = Number(parts.find(p => p.type === 'month').value);
    const label = labelSeason(y, m);
    const teks = `🎉 *${label}*\n━━━━━━━━━━━━━━━━━━━━\n` + (lines.length ? lines.join('\n') + '\n' : '') + (footerText ? `━━━━━━━━━━━━━━━━━━━━\n_${footerText}_` : '');
    let img = null;
    try { const fsm = await import('fs'); img = fsm.readFileSync(new URL(`../assets/season/season_${String(m).padStart(2, '0')}.png`, import.meta.url)); } catch { img = null; }
    if (img) return sock.sendMessage(jid, { image: img, caption: teks }).catch(() => {});
    return sock.sendMessage(jid, { text: teks }).catch(() => {});
}
