# STATUS AIRI'S CORNER (pakej penuh terkini)

## Dah siap (disemak secara statik: sintaks, import, kitaran, nama)
- Season bulanan (reset 1hb 00:00 MYT), amaran 7/3/1 hari, tema bulanan, task season (5 Secret/Fosil, hadiah RM50 juta dibayar season seterusnya)
- Tier ikan: Common, Uncommon (50 ikan), Rare, Epic (kosong), Legend, Mythic, Secret, Fosil (50 ikan)
- Harga: Common RM1k-50k, Uncommon RM50k-100k, Fosil RM50j-100j
- Luck: satu nilai dari joran + akuarium + umpan, dipakai untuk memancing dan jala; kad tangkapan tunjuk label Rendah/Sederhana/Tinggi
- Album ikut nama tier (.album legend|mythic|secret|fossil), achievement hanya ikan hard tier
- Rob: kantoi 25%
- Arahan kasino/judi dan duplikat dibuang
- Aset kebun dari PDF HQ: assets/hq/

## Belum siap
- Katalog Tangkapan Pancing Baharu (38 spesies, nama berbeza): belum diintegrasi, perlu keputusan tier
- Gambar Uncommon, Fosil, acara, season, UI: belum dipasang (ada dalam uploads sebagai katalog PDF)
- Epic: tiada ikan
- Lokap: sebab sebenar belum dikenal pasti (owner dikecualikan dari sekatan)
- Runtime: belum diuji di WhatsApp (sandbox tak boleh sambung)

## Sebelum deploy
1. Pastikan hanya satu instance bot jalan (elak 440 dan MessageCounterError)
2. Set MONGO_URI
3. Jika session error berterusan: RESET_SESSION=1, kemudian buang variable selepas bot sambung
