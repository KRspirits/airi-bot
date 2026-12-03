// 📜 SEJARAH IKAN. Simpan 100 tangkapan terakhir setiap pemain (joran & jala).
export function catatSejarah(pData, ikan, rarity) {
    const senarai = Array.isArray(pData.sejarah_ikan) ? pData.sejarah_ikan : [];
    senarai.push({ nama: ikan.nama, rarity, harga: ikan.harga, t: Date.now() });
    pData.sejarah_ikan = senarai.slice(-100);
}
