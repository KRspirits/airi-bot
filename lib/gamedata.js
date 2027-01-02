// =========================================================================
// 💼 1. PANGKALAN DATA SEKTOR PEKERJAAN (54 KERJAYA)
// =========================================================================
export const JOBS = [
  { id: 1, name: "Pekerja Am Majlis", minPay: 100, maxPay: 180 },
  { id: 2, name: "Pencuci Pinggan", minPay: 105, maxPay: 185 },
  { id: 3, name: "Rider GrabFood", minPay: 110, maxPay: 195 },
  { id: 4, name: "Runner Foodpanda", minPay: 110, maxPay: 195 },
  { id: 5, name: "Pemandu Van Jenazah", minPay: 120, maxPay: 205 },
  { id: 6, name: "Kerani Kaunter", minPay: 125, maxPay: 215 },
  { id: 7, name: "Juruteknik Aircond", minPay: 130, maxPay: 220 },
  { id: 8, name: "Operator Kilang", minPay: 135, maxPay: 225 },
  { id: 9, name: "Penebar Burger", minPay: 140, maxPay: 230 },
  { id: 10, name: "Barista Kopi", minPay: 140, maxPay: 230 },
  { id: 11, name: "Jurujual Coway", minPay: 145, maxPay: 235 },
  { id: 12, name: "Tukang Masak Katering", minPay: 150, maxPay: 240 },
  { id: 13, name: "Graphic Designer", minPay: 155, maxPay: 245 },
  { id: 14, name: "Video Editor TikTok", minPay: 160, maxPay: 250 },
  { id: 15, name: "Social Media Admin", minPay: 160, maxPay: 250 },
  { id: 16, name: "Ejen Hartanah", minPay: 165, maxPay: 255 },
  { id: 17, name: "Tukang Paip", minPay: 165, maxPay: 255 },
  { id: 18, name: "Juruelektrik", minPay: 170, maxPay: 260 },
  { id: 19, name: "Mekanik Motor", minPay: 175, maxPay: 265 },
  { id: 20, name: "Foreman Bengkel", minPay: 180, maxPay: 270 },
  { id: 21, name: "Cikgu Tuisyen", minPay: 185, maxPay: 275 },
  { id: 22, name: "Jurutera Tapak", minPay: 190, maxPay: 285 },
  { id: 23, name: "Akauntan Audit", minPay: 195, maxPay: 290 },
  { id: 24, name: "Pengurus Projek", minPay: 200, maxPay: 295 },
  { id: 25, name: "Peguam Majistret", minPay: 210, maxPay: 300 },
  { id: 26, name: "Doktor Pakar", minPay: 220, maxPay: 310 },
  { id: 27, name: "Software Engineer", minPay: 230, maxPay: 320 },
  { id: 28, name: "Data Scientist", minPay: 240, maxPay: 330 },
  { id: 29, name: "Pilot AirAsia", minPay: 250, maxPay: 340 },
  { id: 30, name: "Kapten Kapal", minPay: 250, maxPay: 340 },
  { id: 31, name: "Arkitek Bangunan", minPay: 245, maxPay: 335 },
  { id: 32, name: "Pakar Bedah", minPay: 260, maxPay: 350 },
  { id: 33, name: "Trader Forex", minPay: 200, maxPay: 340 },
  { id: 34, name: "Pelombong Bitcoin", minPay: 210, maxPay: 350 },
  { id: 35, name: "Content Creator", minPay: 220, maxPay: 345 },
  { id: 36, name: "Streamer MLBB", minPay: 225, maxPay: 355 },
  { id: 37, name: "Tukang Jahit", minPay: 180, maxPay: 260 },
  { id: 38, name: "Web Developer", minPay: 215, maxPay: 325 },
  { id: 39, name: "Ejen Takaful", minPay: 190, maxPay: 280 },
  { id: 40, name: "Pengurus Bank", minPay: 255, maxPay: 345 },
  { id: 41, name: "Cef Eksekutif", minPay: 260, maxPay: 355 },
  { id: 42, name: "Jurugambar", minPay: 205, maxPay: 290 },
  { id: 43, name: "Juruaudit Forensik", minPay: 235, maxPay: 325 },
  { id: 44, name: "Kontraktor Bina", minPay: 245, maxPay: 335 },
  { id: 45, name: "Ahli Farmasi", minPay: 240, maxPay: 330 },
  { id: 46, name: "Pakar Psikologi", minPay: 230, maxPay: 320 },
  { id: 47, name: "Pakar Siber", minPay: 255, maxPay: 345 },
  { id: 48, name: "Pakar Ekonomi", minPay: 270, maxPay: 365 },
  { id: 49, name: "Pelabur Saham", minPay: 280, maxPay: 380 },
  { id: 50, name: "CEO Konglomerat", minPay: 300, maxPay: 400 },
  { id: 101, name: "Pomen Bawah Pokok Ceri", minPay: 130, maxPay: 240 },
  { id: 102, name: "Founder Skincare Timbang Kilo", minPay: 200, maxPay: 350 },
  { id: 103, name: "Tauke Bundle", minPay: 150, maxPay: 280 },
  { id: 104, name: "Flipper Tiket Konsert", minPay: 180, maxPay: 310 }
];

// =========================================================================
// 🏎️ 2. PANGKALAN DATA JENTERA & KENDERAAN (64 JENTERA)
// =========================================================================
export const VEHICLES = [
  { id: "ex5", name: "Honda EX5 High Power 🛵", price: 3000, type: "Motor", speed: 50 },
  { id: "wave125", name: "Honda Wave 125i Ultimo 🛵", price: 5500, type: "Motor", speed: 55 },
  { id: "lc135", name: "Yamaha LC135 5-Speed V8 🏍️", price: 7500, type: "Motor", speed: 65 },
  { id: "y15", name: "Yamaha Y15ZR (Ysuku) Monster 🏍️", price: 10000, type: "Motor", speed: 72 },
  { id: "nvx", name: "Yamaha NVX 155 ABS V2 🛵", price: 12000, type: "Motor", speed: 75 },
  { id: "r15", name: "Yamaha YZF-R15M Quickshifter 🏍️", price: 14000, type: "Motor", speed: 78 },
  { id: "cbr150", name: "Honda CBR150R Fireblade 🏍️", price: 14500, type: "Motor", speed: 79 },
  { id: "z250", name: "Kawasaki Z250 Twin Naked 🏍️", price: 21000, type: "Motor", speed: 85 },
  { id: "mt07", name: "Yamaha MT-07 CP2 Crossplane 🏍️", price: 40000, type: "Motor", speed: 105 },
  { id: "panigale", name: "Ducati Panigale V4S Corse 🚀", price: 180000, type: "Motor", speed: 170 },
  { id: "kancil", name: "Perodua Kancil 660 Manual 🚗", price: 5000, type: "Kereta", speed: 45 },
  { id: "saga", name: "Proton Saga BLM 1.3 CamPro 🚗", price: 12000, type: "Kereta", speed: 55 },
  { id: "wira", name: "Proton Wira 1.5 GLi Injection 🚗", price: 15000, type: "Kereta", speed: 60 },
  { id: "kelisa", name: "Perodua Kelisa Convert Gino 🚗", price: 22000, type: "Kereta", speed: 85 },
  { id: "myvi", name: "Perodua Myvi King 1.5 AV 👑", price: 50000, type: "Kereta", speed: 82 },
  { id: "x50", name: "Proton X50 TGDi Flagship 🚙", price: 90000, type: "Kereta", speed: 95 },
  { id: "civic", name: "Honda Civic FC 1.5 Ketam Turbo 🏎️", price: 130000, type: "Kereta", speed: 110 },
  { id: "gtr", name: "Nissan GT-R R35 Nismo Godzilla 🏎️", price: 650000, type: "Kereta", speed: 165 },
  { id: "lambo", name: "Lamborghini Huracan EVO V10 🏎️", price: 1600000, type: "Kereta", speed: 190 },
  { id: "bugatti_chiron", name: "Bugatti Chiron Super Sport 300+ 🚀", price: 38000000, type: "Kereta", speed: 270 },
];

// =========================================================================
// 🏢 3. PANGKALAN DATA HARTANAH (25 GERAN HARTANAH)
// =========================================================================
export const PROPERTIES = [
  { id: 1, name: "Flat PPR Lembah Subang 🏢", price: 35000, rent: 5000 },
  { id: 2, name: "Rumah Teres 1 Tingkat Bangi 🏡", price: 120000, rent: 17000 },
  { id: 101, name: "Warung Tomyam Kelantan 🍲", price: 180000, rent: 25000 },
  { id: 102, name: "Tapak Carwash 24 Jam 🧽", price: 350000, rent: 48000 },
  { id: 3, name: "Kondominium Mewah KLCC 🏙️", price: 450000, rent: 64000 },
  { id: 4, name: "Semi-D Tropika Shah Alam 🏡", price: 850000, rent: 121000 },
  { id: 103, name: "Kebun Musang King Raub 🌳", price: 1200000, rent: 175000 },
  { id: 5, name: "Banglo Cyberjaya Elite 🏰", price: 1500000, rent: 214000 },
  { id: 6, name: "Penthouse Skyview TRX 🌌", price: 3500000, rent: 500000 },
  { id: 7, name: "Menara Korporat Damansara 🏬", price: 8000000, rent: 1142000 },
  { id: 8, name: "Kompleks Kilang Perindustrian Klang 🏭", price: 15000000, rent: 2142000 },
  { id: 9, name: "Resort Terapung Pulau Langkawi 🏝️", price: 30000000, rent: 4285000 },
  { id: 10, name: "Ladang Kelapa Sawit 500 Ekar Johor 🌴", price: 65000000, rent: 9285000 },
  { id: 11, name: "Pusat Data AI Megastruktur Cyberjaya 🧠", price: 120000000, rent: 17142000 },
  { id: 12, name: "Pulau Peribadi Laut China Selatan 👑", price: 300000000, rent: 42857000 },
  { id: 13, name: "Pelabuhan Kontena Persendirian Port Klang 🚢", price: 550000000, rent: 78571000 },
  { id: 14, name: "Lapangan Terbang Kargo Siber Antarabangsa 🛫", price: 950000000, rent: 135714000 },
  { id: 15, name: "Gugusan Pulau Buatan Gold Coast Cyber 🏝️", price: 1800000000, rent: 257142000 },
  { id: 16, name: "Lombong Emas Bawah Tanah Pahang Deep ⛏️", price: 3500000000, rent: 500000000 },
  { id: 17, name: "Pelantar Minyak & Gas Laut Dalam Terengganu 🛢️", price: 6800000000, rent: 971428000 },
  { id: 18, name: "Stesen Satelit Orbit Bumi Rendah (LEO) 🛰️", price: 12000000000, rent: 1714285000 },
  { id: 19, name: "Mega-Kasino Bawah Laut Pulau Tioman 🎰", price: 25000000000, rent: 3571428000 },
  { id: 20, name: "Pangkalan Pelancaran Roket Angkasa Cyber 🚀", price: 50000000000, rent: 7142857000 },
  { id: 21, name: "Koloni Dom Bawah Tanah Bulan Lunar Alpha 🌕", price: 100000000000, rent: 14285714000 },
  { id: 22, name: "Stesen Angkasa Mega Orbital Airi Prime 🌌", price: 250000000000, rent: 35714285000 }
];

// =========================================================================
// 🐟 4. PANGKALAN DATA HIDUPAN LAUT & AIR TAWAR (26 SPESIES JETI)
// =========================================================================
export const FISH_DATABASE = [
  { id: "f1", name: "Kasut But Getah Koyak 🥾", basePrice: 0, tier: "🗑️ JUNK", weightKg: 1.2, dropRate: 15.0, baseBuff: "Tiada", isJunk: true, isDangerous: false },
  { id: "f2", name: "Tayar Kereta Buruk Berlumut 🛞", basePrice: 0, tier: "🗑️ JUNK", weightKg: 8.5, dropRate: 10.0, baseBuff: "Tiada", isJunk: true, isDangerous: false },
  { id: "f3", name: "Ikan Kembung Segar Pasar 🐟", basePrice: 50, tier: "🌱 COMMON", weightKg: 0.4, dropRate: 20.0, baseBuff: "Gaji +2%", isJunk: false, isDangerous: false },
  { id: "f4", name: "Ikan Gelama Muara 🐟", basePrice: 50, tier: "🌱 COMMON", weightKg: 0.6, dropRate: 18.0, baseBuff: "Gaji +3%", isJunk: false, isDangerous: false },
  { id: "f5", name: "Ikan Keli Afrika L 🐡", basePrice: 50, tier: "🌱 COMMON", weightKg: 2.1, dropRate: 15.0, baseBuff: "CD -5s", isJunk: false, isDangerous: false },
  { id: "f6", name: "Udang Galah Sungai 🦐", basePrice: 150, tier: "🌿 UNCOMMON", weightKg: 0.8, dropRate: 12.0, baseBuff: "Gaji +5%", isJunk: false, isDangerous: false },
  { id: "f7", name: "Sotong Kurita Mini 🐙", basePrice: 150, tier: "🌿 UNCOMMON", weightKg: 1.5, dropRate: 10.0, baseBuff: "Drag +3%", isJunk: false, isDangerous: false },
  { id: "f8", name: "Ketam Bunga Segar 🦀", basePrice: 150, tier: "🌿 UNCOMMON", weightKg: 0.9, dropRate: 9.0, baseBuff: "CD -8s", isJunk: false, isDangerous: false },
  { id: "f9", name: "Ikan Siakap Muara 🐠", basePrice: 1000, tier: "⭐ RARE", weightKg: 3.8, dropRate: 6.0, baseBuff: "Gaji +8%", isJunk: false, isDangerous: false },
  { id: "f10", name: "Jenahak Merah Laut 🐡", basePrice: 1000, tier: "⭐ RARE", weightKg: 5.2, dropRate: 5.0, baseBuff: "Lokap -10%", isJunk: false, isDangerous: false },
  { id: "f11", name: "Pari Gergasi Layang 🦈", basePrice: 1000, tier: "⭐ RARE", weightKg: 14.5, dropRate: 4.0, baseBuff: "Drag +6%", isJunk: false, isDangerous: false },
  { id: "f12", name: "Kerapu Bara Monster 🦈", basePrice: 10000, tier: "💼 EPIC", weightKg: 18.0, dropRate: 2.5, baseBuff: "Gaji +12%", isJunk: false, isDangerous: false },
  { id: "f13", name: "Tuna Sirip Kuning A 🐟", basePrice: 10000, tier: "💼 EPIC", weightKg: 35.4, dropRate: 2.0, baseBuff: "Sewa +10%", isJunk: false, isDangerous: false },
  { id: "f14", name: "Ketam Raja Alaska 🦀", basePrice: 10000, tier: "💼 EPIC", weightKg: 8.2, dropRate: 1.5, baseBuff: "Gamble +5%", isJunk: false, isDangerous: false },
  { id: "f15", name: "Jerung Tukul Pesisir 🦈", basePrice: 100000, tier: "🏴‍☠️ LEGENDARY", weightKg: 65.0, dropRate: 0.8, baseBuff: "PvP +15%", isJunk: false, isDangerous: true },
  { id: "f16", name: "Sotong Kraken Rahsia 🐙", basePrice: 100000, tier: "🏴‍☠️ LEGENDARY", weightKg: 110.0, dropRate: 0.5, baseBuff: "Kebal Hack 20%", isJunk: false, isDangerous: true },
  { id: "f17", name: "Raja Temoleh Perak 👑", basePrice: 100000, tier: "🏴‍☠️ LEGENDARY", weightKg: 42.5, dropRate: 0.3, baseBuff: "Sewa +20%", isJunk: false, isDangerous: false },
  
  // 🌌 MYTHIC TIER: BERNILAI JUTAAN RINGGIT (RM 1.5M - RM 4.0M)
  { id: "f18", name: "Coelacanth Emas 🌟", basePrice: 1500000, tier: "👑 MYTHIC", weightKg: 78.0, dropRate: 0.1, baseBuff: "Gaji +15%", isJunk: false, isDangerous: false },
  { id: "f19", name: "Megalodon Siber 🐉", basePrice: 3500000, tier: "👑 MYTHIC", weightKg: 450.0, dropRate: 0.05, baseBuff: "Gaji & Sewa +25%", isJunk: false, isDangerous: true },
  
  { id: "f_puyu", name: "Ikan Puyu Sawah 🐟", basePrice: 60, tier: "🌱 COMMON", weightKg: 0.2, dropRate: 20.0, baseBuff: "Gaji +2%", isJunk: false, isDangerous: false },
  { id: "f_haruan", name: "Haruan Penyembuh 🐟", basePrice: 180, tier: "🌿 UNCOMMON", weightKg: 1.5, dropRate: 12.0, baseBuff: "Lokap -5%", isJunk: false, isDangerous: false },
  { id: "f_toman", name: "Toman Bunga Ganas 🐠", basePrice: 1200, tier: "⭐ RARE", weightKg: 4.5, dropRate: 6.0, baseBuff: "Gaji +10%", isJunk: false, isDangerous: false },
  { id: "f_kelah", name: "Kelah Merah Mahkota 🐡", basePrice: 15000, tier: "💼 EPIC", weightKg: 6.0, dropRate: 2.0, baseBuff: "Sewa +12%", isJunk: false, isDangerous: false },
  { id: "f_kelisa", name: "Kelisa Arowana Emas 🌟", basePrice: 85000, tier: "🏴‍☠️ LEGENDARY", weightKg: 2.5, dropRate: 0.8, baseBuff: "PvP +15%", isJunk: false, isDangerous: false },
  { id: "f_buaya", name: "Buaya Tembaga Sesat 🐊", basePrice: 120000, tier: "🏴‍☠️ LEGENDARY", weightKg: 250.0, dropRate: 0.5, baseBuff: "Kebal Rompak 20%", isJunk: false, isDangerous: true },
  
  // 🌌 MYTHIC TIER: NAGA TASIK CHINI (RM 4.0M)
  { id: "f_naga", name: "Naga Tasik Chini 🐉", basePrice: 4000000, tier: "👑 MYTHIC", weightKg: 850.0, dropRate: 0.02, baseBuff: "Gaji +25%", isJunk: false, isDangerous: true }
];

// =========================================================================
// 📱 5. PANGKALAN DATA GAJET & TELEFON PINTAR (20 GAJET)
// =========================================================================
export const PHONE_DEVICES = [
  { id: "nokia3310", name: "Nokia 3310 Sabun 🧱", price: 150, bonus: "Potong 15% denda polis", perk: "def", val: 0.15 },
  { id: "redmi12", name: "Redmi Note 12 5G 📲", price: 750, bonus: "Gaji kerja +5%", perk: "work", val: 0.05 },
  { id: "infinixgt", name: "Infinix GT 20 Pro 🎮", price: 1200, bonus: "Potong 15s cooldown kerja", perk: "cd", val: 15000 },
  { id: "poco_f6", name: "POCO F6 Speed Beast ⚡", price: 1800, bonus: "Menang drag +7%", perk: "race", val: 0.07 },
  { id: "iqoo12", name: "iQOO 12 Monster Gaming (OriginOS) 🐉", price: 3300, bonus: "Skrin 144Hz, menang drag +15%", perk: "race", val: 0.15 },
  { id: "rog8", name: "ROG Phone 8 Pro 🕶️", price: 4600, bonus: "Rompak kawan +12%", perk: "pvp", val: 0.12 },
  { id: "ip15pro", name: "iPhone 15 Pro Titanium 🍏", price: 5400, bonus: "Gaji kerja +20%", perk: "work", val: 0.20 },
  { id: "s24ultra", name: "Samsung Galaxy S24 Ultra AI 🤖", price: 6200, bonus: "Hack bank +15%", perk: "crime", val: 0.15 },
  { id: "magicv2", name: "HONOR Magic V2 Lipat 📂", price: 6900, bonus: "Faedah dividen bank +10%", perk: "bank", val: 0.10 },
  { id: "shadow_phone", name: "Shadow Legion X CyberDeck 🐺", price: 15000, bonus: "Gajet Ultimate Founder! +20%", perk: "god", val: 0.20 },
  { id: "vertu_sig", name: "Vertu Signature Cobra Sapphire 🐍", price: 50000, bonus: "Pendapatan sewa hartanah +25%", perk: "rent", val: 0.25 },
  { id: "solana_saga", name: "Solana Saga Genesis Crypto 🪙", price: 85000, bonus: "Keuntungan Kripto & Emas +15%", perk: "trade", val: 0.15 },
  { id: "caviar_gold", name: "Caviar Gold iPhone 24K Emas 👑", price: 140000, bonus: "Gaji kerja +35% & Kebal Rompak +10%", perk: "work", val: 0.35 },
  { id: "tonino_lambo", name: "Tonino Lamborghini 88 Tauri 🏎️", price: 220000, bonus: "Menang Drag Race +25%", perk: "race", val: 0.25 },
  { id: "crypto_node", name: "Satoshi Quantum CyberRig 💻", price: 500000, bonus: "Dividen bank +30%", perk: "bank", val: 0.30 },
  { id: "starlink_deck", name: "Starlink Orbital Satellite Rig 🛰️", price: 1200000, bonus: "Peluang godam bank naik +25%", perk: "crime", val: 0.25 },
  { id: "falcon_super", name: "Falcon SuperNova Pink Diamond 💎", price: 3500000, bonus: "Diskaun denda lokap 40%", perk: "def", val: 0.40 },
  { id: "neural_optic", name: "Neuralink Cyber-Cranial Device 🧠", price: 8000000, bonus: "Potong 25s semua cooldown RPG", perk: "cd", val: 25000 },
  { id: "quantum_prime", name: "Quantum Matrix Core OS 🌌", price: 20000000, bonus: "Menang Coinflip/Slot +15%", perk: "gamble", val: 0.15 },
  { id: "airi_chrono", name: "Airi Chrono Infinity Handheld 🔮", price: 50000000, bonus: "Gajet Dewa! +40% Semua Payout", perk: "god", val: 0.40 }
];
