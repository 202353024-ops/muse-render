// cahaya.js: preset cahaya dan langit. Angka-angka ini yang membuat gaya filmnya; ubah lewat salinan, bukan di sini.
// az arah matahari (derajat, 90 = dari +z ke arah kamera), el tinggi matahari, sky/ground/hemi cahaya langit, sun/sunI matahari, fog/fogD kabut,
// top/hor warna langit atas/kaki langit, awC/awS awan terang/teduh, cov tutupan awan (kecil = penuh), env pantulan langit, ex/sat/con/vig grading dunia, kx terang kartu karakter, bay setengah lebar bayangan (m)
/** siang cerah, dasar semua film */
export const SIANG = { az: 132, el: 48, sky: '#c4dcff', ground: '#9a7250', hemi: 1.25, sun: '#fff0d8', sunI: 5.0, fog: '#c4dcea', fogD: 0.0075, top: '#2478d4', hor: '#cbe4f4', awC: '#ffffff', awS: '#a9bdd2', cov: 0.54, env: 0.55, ex: 0.8, sat: 1.06, con: 0.35, vig: 0.3, kx: 0.56, bay: 11 };
/** siang sepi: lebih pucat dan miring */
export const SEPI = { ...SIANG, sat: 0.86, az: 150, el: 40, sun: '#ffe6c0', hor: '#e2e4dc' };
/** maghrib: langit jingga-ungu. Tambahkan titik: [{ c, i, p: [x, y, z], d }] untuk lampu (maksimal 4) */
export const MAGHRIB = { az: 98, el: 17, sky: '#b9b2ee', ground: '#6a5668', hemi: 1.3, sun: '#ffc08c', sunI: 3.6, fog: '#cfa2a2', fogD: 0.011, top: '#46589c', hor: '#ffa06c', awC: '#ffbe92', awS: '#8d80ae', cov: 0.42, env: 0.55, ex: 0.92, sat: 0.98, con: 0.32, vig: 0.4, kx: 0.92, bay: 11 };
/** setelah matahari turun, muka orang tetap terbaca */
export const SORE = { ...MAGHRIB, ex: 0.8, kx: 0.88 };
/** gelap menjelang malam, untuk akhir timelapse */
export const PETANG = { ...MAGHRIB, ex: 0.72, kx: 0.84 };
// ---------- turunan untuk cerita lain; rumusnya sama, sudah dicek terhadap wajah dan jalan yang sama ----------
/** pagi: matahari rendah dari samping, kabut hangat */
export const PAGI = { ...SIANG, az: 116, el: 25, sky: '#cfe0ff', ground: '#9c7c5c', hemi: 1.3, sun: '#ffd9a6', sunI: 4.6, fog: '#f2dfc6', fogD: 0.0095, top: '#4f97dc', hor: '#ffe4bf', awC: '#fff3e0', awS: '#c4b6c6', cov: 0.56, ex: 0.82, sat: 1.03, kx: 0.58 };
/** mendung dan hujan */
export const MENDUNG = { ...SIANG, az: 140, el: 58, sky: '#c2cddb', ground: '#837c76', hemi: 2.1, sun: '#dfe6f0', sunI: 1.3, fog: '#a8b3bf', fogD: 0.013, top: '#66768a', hor: '#b3bdc8', awC: '#c0c9d3', awS: '#717d8b', cov: 0.34, env: 0.6, ex: 0.92, sat: 0.86, con: 0.32, vig: 0.38, kx: 0.86 };
/** dalam ruangan siang hari: matahari masuk dari jendela kiri (set ruangan) */
export const DALAM = { ...SIANG, az: 164, el: 30, sky: '#fff4e6', ground: '#d8bfa0', hemi: 3.0, sun: '#ffe6bc', sunI: 5.2, fog: '#efe6d6', fogD: 0.001, env: 0.4, ex: 0.66, sat: 1.04, con: 0.34, vig: 0.34, kx: 0.95, bay: 6 };
/** malam: cahaya bulan biru. Wajib ditemani world.malam 1.3 (lampu toko) dan 1-3 titik lampu hangat */
export const MALAM = { ...SIANG, az: 122, el: 40, sky: '#6b7cc8', ground: '#33335a', hemi: 1.25, sun: '#9db2ff', sunI: 1.5, fog: '#1f2748', fogD: 0.014, top: '#0b1236', hor: '#2c3a6e', awC: '#46568e', awS: '#1b2450', cov: 0.5, env: 0.5, ex: 1.0, sat: 1.0, con: 0.3, vig: 0.46, kx: 1.05 };
