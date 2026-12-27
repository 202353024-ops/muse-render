// story.js — "Gara-Gara Kamu, Warung Tutup" (VO 47,725688 dtk, 1433 frame, 26 shot).
// Tokoh orisinal: Dimas, Bu Sari, Pak RT, tukang ojek, warga gang.
// Animasi: tiap aksi ancang-ancang (jongkok 3-6 frame) -> aksi cepat -> kelewatan
// (pop/ring) -> reda. Reaksi jatuh 0-3 frame SEBELUM kata kuncinya (waktu kata dari
// suara.json ditulis di komentar tiap shot). VO/naskah/subs tidak diubah.
import { clamp, lerp, ramp, sin, cos, abs, mixL, kv, q, E, pop, ring, kick, dip, cam, K, m, Bk, JL, balon, TX, bunga, potret, film, daun as daunLayang, X } from './sutradara.js';
import { SIANG, PAGI, MENDUNG, SEPI, SORE } from './cahaya.js';

export const TOTAL = 1433;
const ST = [["1A",0],["1B",46],["2A",105],["2B",226],["3A",266],["3B",348],["3C",396],["4A",442],["4B",516],["5A",578],["5B",670],["5C",711],["6A",755],["6B",810],["7A",874],["8A",936],["8B",978],["8C",1007],["9A",1055],["9B",1121],["10A",1162],["10B",1201],["10C",1232],["11A",1268],["11B",1323],["11C",1373]];
// Transisi masuk tiap shot, arah sentakan bergantian; 7A terkunci (tanpa TR),
// 8A menyambung gerak jalan, 11C reda hangat tanpa sentakan.
const TR = { '1B':['Z'], '2A':['W',1,0], '2B':['Z'], '3A':['W',-1,0], '3B':['W',1,0], '3C':['Z'],
  '4A':['W',0,-1], '4B':['W',1,0], '5A':['W',-1,0.2], '5B':['Z'], '5C':['W',0,-1], '6A':['W',1,0],
  '6B':['Z'], '8B':['W',0,-1], '8C':['W',-1,0], '9A':['Z'], '9B':['W',1,0], '10A':['W',-1,0],
  '10B':['Z'], '10C':['W',1,0], '11A':['W',-1,0], '11B':['Z'] };

const DIMAS = { cloth:'#2e9e57', pant:'#8a5a34', skin:'#d99a6c', hat:'none', h1:'rambut', hb:'rambutB', rb:'B', bx:'mDaun', mid:'celanaDimas', shoe:'#2b2140', seed:11 };
const SARI  = { cloth:'#8a4a8a', pant:'#5a3a5a', skin:'#e2a878', hat:'hijab', scarf:'#d94f70', bx:'daster', apron:'#fff3d6', shoe:'#7a4a2c', seed:6 };
const RT    = { cloth:'#f2efe6', pant:'#2f8f6a', skin:'#c98a5e', hat:'none', h1:'peci', hb:'peci', mid:'sarung', stache:'#e8e4da', specs:1, shoe:'#7a4a2c', seed:3 };
const OJEK  = { cloth:'#f0b02a', pant:'#2b2f45', skin:'#d99a6c', hat:'none', h1:'helm', hb:'hbO', bx:'ojolBx', shoe:'#2b2140', seed:8 };
const WARGA = [
  { cloth:'#ef7f5a', pant:'#4a4460', skin:'#e2a878', hat:'hair', hair:'#5a3b2a', seed:7 },
  { cloth:'#6f8fe0', pant:'#3b3f5e', skin:'#d99a6c', hat:'hair', hair:'#2a2230', specs:1, seed:4 },
  { cloth:'#e2473f', pant:'#4a4460', skin:'#c98a5e', hat:'cap', cap:'#2f8f86', seed:9 },
  { cloth:'#8a5cf0', pant:'#3b3f5e', skin:'#e8b488', hat:'hijab', scarf:'#3f8fcf', seed:12 },
  { cloth:'#f7f4ea', pant:'#c98a5e', skin:'#c98a5e', hat:'bald', bx:'singlet', mid:'sarung', stache:'#e8e4da', seed:5 },
  { cloth:'#2fbf9a', pant:'#4a4460', skin:'#d8a078', hat:'bun', hair:'#2a2230', seed:14 },
];

const WARUNG_POS = { p:[1.95,0,-9.7], r:[0,-0.18,0] };
const BANGKU = { p:[-1.15,0,-7.3], r:[0,0.9,0] }, KARDUS = { p:[-1.55,0,-7.4], r:[0,0.5,0] };
const BUKA   = { warungBuka:WARUNG_POS, bangkuK:BANGKU, kardusG:KARDUS };
const SEPIW  = { warungSepi:WARUNG_POS, bangkuK:BANGKU, kardusG:KARDUS };
const KOSONG = { warungKosong:WARUNG_POS, bangkuK:BANGKU, kardusG:KARDUS };
// Papan tutup bergoyang pelan kena angin; hentakan lebih besar sesudah kata "Tutup" (27,05).
const tutup = (s) => ({ ...KOSONG, papanTutup:{ p:[1.6,1.5,-8.42], r:[0,-0.18, q(0.04+0.018*sin(s*1.7)+0.05*ring(s,27.02,1.4,2.2),3)] } });
const MOTOR  = { motorA:{ p:[-1.2,0,-8.7], r:[0,0.55,0] } };
// Revisi U2: di shot kerumunan motor parkir di ruang kosong kiri-depan,
// tidak lagi bersembunyi di belakang warga/bangku.
const MOTOR_KERUMUNAN = { motorA:{ p:[-0.92,0,-6.78], r:[0,0.88,0] } };
// Revisi U1: Bu Sari di samping etalase pada shot penting (badan + celemek
// terbaca, kaki di tanah), dan lebih maju di belakang etalase rendah pada
// shot lebar/kerumunan.
const SARI_SAMPING = [1.78,0,-8.48];
const SARI_BELAKANG = [2.38,0.12,-9.42];
// Daun pembingkai depan yang bergoyang (gerak latar, bukan stiker diam).
const daun = (s,x,z,sc=0.55,ph=0) => ({ daun1:{ p:[q(x+0.05*sin(s*1.3+ph),3),0,z], s:sc } });
const daun2 = (s,x,z,sc=0.5,ph=2) => ({ daun2:{ p:[q(x+0.04*sin(s*1.1+ph),3),0,z], s:sc } });
// Daun kering melayang untuk shot sepi.
const daunJatuh = (s,t0,x,y,z,vx=-0.35) => { const u=s-t0; return u<0?[]:[daunLayang(u,[x,y,z],[vx,-0.55,0],t0*7,0.16,'#c98a3a')]; };

const adegan = (s, a, b, look, act, world, o={}) => ({
  cam: o.keys ? K(s, o.keys.map(([t,p,l,f,r,e]) => [t, cam(p, l||look, f??o.fov??50, r??0), e||'io']))
    : K(s, [[o.t0 ?? 0, cam(a, look, o.fov ?? 50, o.roll ?? 0)], [(o.t1 ?? 60), cam(b, look, o.fov ?? 50, -(o.roll ?? 0)*0.5), 'lin']]),
  foc: o.foc || look, ap: o.ap ?? 0.0012, sh: o.sh || [0.8,0,-8], hand: o.hand ?? 1,
  ...(o.light ? { light:o.light } : {}), ...(o.shake ? { shake:o.shake } : {}),
  world: { p: world, ...(o.world || {}) }, act,
});

// --- alat gerak tokoh ---
const P = (s,t,d=0.22) => q(clamp(pop(s,t,d,1.5),0,1),3);          // pindah pose memantul (kelewatan di pop)
const anc = (s,t) => q(10*dip(s,t-0.17,7) - 6*dip(s,t,9));          // ancang-ancang jongkok, lalu tegak
const reda = (s,t) => q(7*dip(s,t+0.12,5));                          // reda sesudah aksi
const goyangKepala = (s,t) => q(5*ring(s,t,1.8,3.5));                // sisa ayunan kepala
// Berjalan dari p0 ke p1 antara t0-t1 lalu berhenti (langkah mengecil, dip mendarat).
const jalan = (o,s,t0,t1,p0,p1) => {
  const u = E(s,t0,t1), w = 1-E(s,t1-0.28,t1), j = JL(s,1,Math.max(0,w));
  const p = [lerp(p0[0],p1[0],u), 0, lerp(p0[2],p1[2],u)];
  return m({ ...o, ...(s<t1?j:{}), cr:q((s<t1?j.cr:0)+8*dip(s,t1,6)) }, p);
};
// Warga: muncul berurutan (tiba + dip), kepala menoleh dengan telat berbeda.
const wargaDi = (s,t0,list) => list.map(([i,x,z,e,pose],k) => {
  const t = t0 + k*0.14, tiba = P(s,t,0.3);
  return m({ ...WARGA[i], expr:e||'kepo', L:k%2?'hip':'down', R:pose||'down',
    R2:pose||'down', rk:P(s,t+0.05), cr:q(9*dip(s,t,6)),
    facing:q(0.25*sin(k*2.1)*tiba), look:q(0.3*cos(k*1.7)*tiba), headTilt:goyangKepala(s,t) },
    [x, q(0.22*(1-tiba),3), z], q(0.7+0.3*tiba,3));
});

const N = {
  // 1A Kail: ancang-ancang, tunjuk + crash zoom 2 frame sebelum "kamu" (0,66).
  '1A': (f,l,s) => adegan(s,null,null,[0.75,1.25,-7.4],
    [m({ ...DIMAS, expr:s<0.6?'bingung':'panikDimas', L:'down', R:'down', R2:'point', rk:P(s,0.58),
        sweat:s>0.62?1:undefined, blink:s>0.6?0:undefined,
        cr:q(anc(s,0.6)+reda(s,0.75)), headTilt:goyangKepala(s,0.62), facing:q(0.35*P(s,0.58)), look:q(0.5*P(s,0.58)) },[0.45,0,-6.35]),
     ...TX('TUTUP!', [0.95,2.42,-6.9], 0.27, '#ff6a4a', s-0.63, 0.75),
     ...daunJatuh(s,0.2,1.5,2.2,-5.4)],
    { ...tutup(s), ...daun(s,-1.25,-4.6,0.5) },
    { ap:0.0016, shake:kick(s,0.63,0.008), keys:[
      [0,[-0.25,1.36,-2.75],[0.95,1.25,-7.6],52,2],[0.5,[-0.15,1.4,-3.0],[0.95,1.25,-7.6],52,2.5,'halus'],
      [0.72,[0.05,1.46,-3.45],[0.95,1.25,-7.6],50,-1.5,'snap'],[1.53,[0.12,1.48,-3.6],[0.95,1.25,-7.6],50,-0.5,'lin']] }),
  // 1B Lebar: kamera mundur mengungkap warung gelap; kepala menunduk sebelum "tutup" (3,13).
  '1B': (f,l,s) => adegan(s,null,null,[1.15,1.15,-8.2],
    [m({ ...DIMAS, expr:'panikDimas', L:'down', R:'down', nd:q(3+9*E(s,3.02,3.45)),
        cr:q(anc(s,3.05)), headTilt:goyangKepala(s,3.1) },[0.5,0,-6.5]),
     ...daunJatuh(s,1.8,1.9,2.4,-5.0), ...daunJatuh(s,2.5,-1.2,2.6,-6.2,0.3)],
    { ...tutup(s), ...daun(s,1.7,-3.2,0.65), ...daun2(s,-1.7,-3.8,0.5) },
    { ap:0.0007, keys:[[1.53,[-0.35,1.75,-2.6],null,50,-1.5],[3.5,[-0.7,2.05,-1.5],null,50,0.8,'out']] }),
  // 2A Mundur ke awal: Bu Sari menyerahkan kopi; kopi berpindah sebelum kata "kopi" (5,65),
  // Dimas menyeruput + nyengir sebelum "satu gelas" (5,95), Bu Sari mulai curiga.
  '2A': (f,l,s) => { const serah = s>=5.6; return adegan(s,null,null,[1.45,1.2,-8.0],
    [m({ ...DIMAS, expr:s<5.9?'kepo':'nyengir', L:'down', R:serah?'hold':'reach', R2:serah?'hold':'reach', rk:P(s,5.55),
        ...(serah?{hr:'kopi'}:{}), facing:0.55, look:0.7, nd:q(6*E(s,5.9,6.2)-6*E(s,6.5,6.9)),
        cr:q(anc(s,5.58)+reda(s,6.0)), headTilt:goyangKepala(s,5.62) },[0.65,0,-7.35]),
     m({ ...SARI, expr:s<6.3?'ramah':'bingung', L:'down', R:'serve', R2:'down', rk:P(s,5.75),
        ...(serah?{}:{hr:'kopi'}), facing:-0.45, look:-0.6, cr:q(anc(s,5.5)), headTilt:goyangKepala(s,6.35) },SARI_SAMPING)],
    { ...BUKA, ...daun(s,-1.45,-5.0,0.45) },
    { ap:0.0013, keys:[[3.5,[0.55,1.62,-4.9],[2.3,1.35,-9.2],52,1.5],[5.2,[-0.45,1.55,-4.15],[1.55,1.25,-8.4],52,1,'halus'],
      [5.78,[-0.72,1.52,-3.8],[1.5,1.22,-8.4],50,-1,'snap'],[7.53,[-0.8,1.55,-3.95],[1.5,1.22,-8.4],50,-0.5,'lin']] }); },
  // 2B Dekat: janji "Besok ya, Bu" (7,59); angkat gelas janji, balon muncul, Bu Sari geleng pelan.
  '2B': (f,l,s) => adegan(s,null,null,[0.95,1.3,-7.0],
    [m({ ...DIMAS, expr:'talk', open:q(0.25+0.45*abs(sin(s*10))), L:'down', R:'hold', R2:'up', rk:P(s,7.52),
        hr:'kopi', facing:0.5, look:0.65, cr:q(anc(s,7.52)+reda(s,8.1)), headTilt:q(4*sin(s*5)*E(s,7.6,7.9)*(1-E(s,8.3,8.7))) },[0.65,0,-7.35]),
     m({ ...SARI, expr:'bingung', L:'down', L2:'hip', lk:P(s,8.0), R:'down', facing:-0.5, look:-0.7,
        headTilt:q(6*sin((s-8.05)*7)*E(s,8.05,8.25)*(1-E(s,8.55,8.9))) },SARI_SAMPING),
     ...balon('BESOK YA,\nBU?', [1.12,2.18,-6.9], 0.46, s-7.56, { n:1+Math.floor(Math.max(0,s-7.56)/0.22), f:-0.5 })],
    { ...BUKA, ...daun(s,1.85,-5.2,0.5) },
    { ap:0.0016, keys:[[7.53,[-0.35,1.42,-3.55],[1.15,1.3,-7.6],52,-2],[7.75,[-0.18,1.48,-3.95],[1.15,1.3,-7.6],50,1,'snap'],[8.87,[-0.1,1.5,-4.1],[1.15,1.3,-7.6],50,0.5,'lin']] }),
  // 3A Pak RT masuk berjalan dari kiri, menunjuk sebelum "ngutang" (10,89);
  // Dimas menoleh kaget sebelum "Pak RT" (9,89), Bu Sari pasrah.
  '3A': (f,l,s) => adegan(s,null,null,[1.1,1.2,-8.0],
    [jalan({ ...RT, expr:'songong', L:'hip', R:'down', R2:'point', rk:P(s,10.8), facing:0.55, look:0.7,
        cr:q(anc(s,10.82)), headTilt:goyangKepala(s,10.86) }, s, 8.95, 10.05, [-1.55,0,-6.4], [-0.28,0,-7.15]),
     m({ ...DIMAS, expr:s<9.85?'nyengir':'panikDimas', L:'down', R:'hold', hr:'kopi',
        facing:q(0.5-0.95*P(s,9.82)), look:q(0.65-1.3*P(s,9.8)), sweat:s>9.9?1:undefined, blink:s>9.85?0:undefined,
        cr:q(anc(s,9.85)+reda(s,10.2)), headTilt:goyangKepala(s,9.88) },[0.65,0,-7.35]),
     m({ ...SARI, expr:s<10.8?'bingung':'pasrah', L:'down', R:'serve', R2:'down', rk:P(s,10.85),
        facing:-0.35, look:-0.5, nd:q(7*E(s,10.85,11.25)) },SARI_SAMPING)],
    { ...BUKA, ...daun(s,1.8,-4.8,0.55) },
    { ap:0.0012, keys:[[8.87,[-1.6,1.58,-3.0],[0.95,1.2,-8.0],52,2],[10.8,[-1.35,1.62,-3.55],[0.95,1.2,-8.0],52,1,'halus'],
      [11.0,[-1.18,1.64,-3.85],[0.95,1.2,-8.0],50,-1,'snap'],[11.6,[-1.12,1.66,-4.0],[0.95,1.2,-8.0],50,-0.5,'lin']] }),
  // 3B Tukang ojek masuk berjalan, motornya meluncur masuk dan berhenti di belakang;
  // tangan terangkat sebelum "ojek" (12,58), Dimas makin panik, Bu Sari pasrah.
  '3B': (f,l,s) => { const mx = kv(s,[[11.6,-3.6],[12.45,-0.92,'out']]); return adegan(s,null,null,[0.35,1.15,-7.8],
    [jalan({ ...OJEK, expr:'nyengir', L:'down', R:'down', R2:'up', rk:P(s,12.5), facing:0.45, look:0.6,
        cr:q(anc(s,12.52)+reda(s,12.9)), headTilt:goyangKepala(s,12.56) }, s, 11.65, 12.4, [-1.7,0,-6.6], [-0.05,0,-7.05]),
     m({ ...DIMAS, expr:'panikDimas', L:'down', R:'hold', hr:'kopi', facing:-0.55, look:-0.7, sweat:1,
        cr:q(anc(s,12.5)), headTilt:goyangKepala(s,12.55) },[0.75,0,-7.35]),
     m({ ...SARI, expr:'pasrah', L:'hip', R:'down', facing:-0.4, look:-0.55, nd:q(6*E(s,12.5,12.9)) },SARI_SAMPING)],
    { ...SEPIW, motorA:{ p:[q(mx,3),0,-6.78], r:[0,0.88+q(0.05*ring(s,12.45,2,4),3),0] }, ...daun(s,1.75,-4.7,0.5) },
    { ap:0.0013, shake:kick(s,12.45,0.004), keys:[[11.6,[0.95,1.35,-3.4],[0.1,1.15,-7.8],50,-2],
      [12.45,[0.8,1.42,-3.95],[0.35,1.15,-7.8],48,1,'snap'],[13.2,[0.85,1.45,-4.1],[0.35,1.15,-7.8],48,0.5,'lin']] }); },
  // 3C Satu gang: warga tiba berurutan tiap 0,14 dtk sebelum "satu gang" (13,66),
  // kamera terdesak mundur-naik, Bu Sari angkat dua tangan.
  '3C': (f,l,s) => adegan(s,null,null,[0.55,1.05,-8.3],
    [m({ ...DIMAS, expr:'panikDimas', L:'down', R:'hold', hr:'kopi', sweat:1, cr:q(anc(s,13.6)), headTilt:goyangKepala(s,13.65) },[0.65,0,-7.35]),
     m({ ...RT, expr:'songong', L:'hip', R:'point', cr:q(5*dip(s,13.75,6)) },[-0.15,0,-6.9]),
     m({ ...OJEK, expr:'nyengir', L:'down', R:'up', cr:q(5*dip(s,13.9,6)) },[-0.75,0,-7.7]),
     m({ ...SARI, expr:'panik', L:'down', L2:'open', lk:P(s,13.95), R:'down', R2:'open', rk:P(s,13.98),
        cr:q(anc(s,13.95)), headTilt:goyangKepala(s,14.0) },SARI_BELAKANG),
     ...wargaDi(s,13.3,[[0,1.75,-6.35],[1,-1.15,-8.6],[2,0.15,-8.9],[3,1.3,-7.7],[4,-0.65,-10.1],[5,0.75,-10.35]])],
    { ...SEPIW, ...MOTOR_KERUMUNAN, ...daun(s,1.9,-3.4,0.7), ...daun2(s,-1.8,-4.0,0.55) },
    { ap:0.0006, keys:[[13.2,[-0.55,2.05,-1.6],null,56,1],[14.0,[-0.75,2.4,-1.05],null,56,-1,'halus'],[14.73,[-0.85,2.6,-0.8],null,56,-0.5,'lin']] }),
  // 4A Buku utang: Bu Sari menulis (tangan bergetar kecil), buku besar di etalase
  // memantul membesar sebelum "tebal" (16,50), Dimas mengintip makin dekat.
  '4A': (f,l,s) => { const bs = 0.75+0.45*P(s,16.42,0.35); return adegan(s,null,null,[2.4,1.2,-8.6],
    [m({ ...SARI, expr:'fokus', L:'hold', hl:'bukuUtang', R:'point', wa:q(7*sin(s*13)*E(s,14.85,15.1)*(1-E(s,16.4,16.7))),
        nd:10, facing:-0.25, look:-0.35, cr:q(anc(s,16.45)), headTilt:goyangKepala(s,16.5) },[2.28,0,-8.48]),
     m({ ...DIMAS, expr:s<16.45?'kepo':'panikDimas', L:'down', R:'down', facing:0.55, look:0.7,
        sweat:s>16.5?1:undefined, cr:q(anc(s,16.45)+reda(s,16.9)) },[q(1.25-0.18*E(s,15.0,16.4),3),0,-6.9])],
    { ...SEPIW, bukuBesar:{ p:[1.52,0.7,-8.78], r:[0,-0.3,q(0.04*ring(s,16.42,2,4),3)], s:q(bs,3) }, ...daun(s,-0.9,-6.0,0.45) },
    { ap:0.0015, shake:kick(s,16.45,0.005), keys:[[14.73,[0.05,1.52,-4.15],[2.1,1.3,-8.8],52,-1.5],[16.35,[0.28,1.58,-4.55],[2.1,1.3,-8.8],52,-1,'halus'],
      [16.58,[0.45,1.62,-4.85],[2.15,1.3,-8.8],50,1,'snap'],[17.2,[0.52,1.64,-5.0],[2.15,1.3,-8.8],50,0.5,'lin']] }); },
  // 4B Rak kosong: Bu Sari meraih rak, tangan turun lemas sebelum "kosong" (18,43);
  // kamera miring mengikuti rak, Dimas menunduk.
  '4B': (f,l,s) => adegan(s,null,null,[2.45,1.45,-8.8],
    [m({ ...SARI, expr:'sad', L:'down', R:'reach', R2:'down', rk:P(s,18.35), facing:-0.3, look:-0.4,
        nd:q(3+9*E(s,18.35,18.8)), cr:q(anc(s,18.38)), headTilt:goyangKepala(s,18.45) },SARI_SAMPING),
     m({ ...DIMAS, expr:'bingung', L:'down', R:'down', facing:0.5, look:0.65,
        nd:q(9*E(s,18.38,18.85)), cr:q(reda(s,18.5)) },[0.65,0,-7.35])],
    { ...KOSONG, ...daun(s,-1.35,-5.4,0.5) },
    { ap:0.0011, light:mixL(SIANG,SEPI,E(s,17.2,19.2)), keys:[[17.2,[-0.35,1.66,-3.55],[2.55,1.5,-9.0],52,1.5],
      [18.35,[-0.05,1.78,-4.05],[2.0,1.45,-9.0],52,0.5,'halus'],[19.33,[0.1,1.84,-4.3],[1.8,1.42,-9.0],52,-0.5,'lin']] }),
  // 5A Pagi sepi: Dimas datang berjalan pelan, berhenti; cahaya meredup sebelum "gelap" (21,54).
  '5A': (f,l,s) => adegan(s,null,null,[1.2,1.1,-8.4],
    [jalan({ ...DIMAS, expr:'bingung', L:'down', R:'down', nd:q(4+7*E(s,21.45,21.95)),
        headTilt:goyangKepala(s,21.5) }, s, 19.35, 21.3, [-0.9,0,-5.6], [0.55,0,-6.35]),
     ...daunJatuh(s,19.8,1.6,2.6,-5.2), ...daunJatuh(s,20.9,-1.4,2.8,-6.0,0.3)],
    { ...KOSONG, ...daun(s,1.8,-3.6,0.65), ...daun2(s,-1.75,-4.2,0.5) },
    { ap:0.0007, light:mixL(PAGI,MENDUNG,E(s,21.45,22.3)*0.55), keys:[[19.33,[-1.1,1.85,-1.7],null,50,-1],
      [21.45,[-0.8,2.05,-2.35],null,50,0,'halus'],[22.37,[-0.65,2.12,-2.55],null,50,0.5,'lin']] }),
  // 5B Tidak ada kopi: Dimas mengetuk etalase kosong sebelum "kopi" (23,18), geleng kepala.
  '5B': (f,l,s) => adegan(s,null,null,[2.2,1.0,-8.2],
    [m({ ...DIMAS, expr:'oh', L:'down', R:'down', R2:'reach', rk:P(s,22.75), wa:q(9*sin(s*16)*E(s,22.9,23.05)*(1-E(s,23.35,23.6))),
        facing:0.55, look:0.7, cr:q(anc(s,23.1)), headTilt:q(6*sin((s-23.2)*8)*E(s,23.2,23.4)*(1-E(s,23.6,23.73))) },[1.05,0,-6.7])],
    { ...KOSONG, ...daun(s,-1.1,-5.8,0.45) },
    { ap:0.0015, light:PAGI, shake:kick(s,23.0,0.003), keys:[[22.37,[-0.3,1.3,-3.8],[2.05,1.05,-8.4],52,2],
      [23.1,[-0.05,1.38,-4.3],[2.05,1.05,-8.4],50,-1,'snap'],[23.73,[0.02,1.42,-4.45],[2.05,1.05,-8.4],50,-0.5,'lin']] }),
  // 5C Tidak ada gorengan: kamera tinggi menunduk ke nampan kosong, Dimas tertunduk
  // makin dalam sebelum "gorengan" (24,44), perut berbunyi (tangan ke perut).
  '5C': (f,l,s) => adegan(s,null,null,[2.0,0.95,-8.0],
    [m({ ...DIMAS, expr:'sad', L:'down', L2:'hip', lk:P(s,24.6), R:'down', nd:q(8+13*E(s,24.35,24.9)),
        facing:0.4, look:0.55, cr:q(anc(s,24.38)+reda(s,24.9)), headTilt:goyangKepala(s,24.45) },[1.2,0,-6.7]),
     ...TX('KRUKUK', [1.62,1.98,-6.6], 0.18, '#ffffff', s-24.7, 0.45)],
    { ...KOSONG, ...daun(s,-0.75,-5.9,0.5) },
    { ap:0.0012, light:PAGI, keys:[[23.73,[0.25,2.1,-3.85],[1.95,0.95,-8.2],52,-2],
      [24.4,[0.5,2.24,-4.35],[1.95,0.95,-8.2],50,1,'halus'],[25.23,[0.58,2.3,-4.5],[1.95,0.95,-8.2],50,0.5,'lin']] }),
  // 6A Mendekati tulisan: Dimas melangkah masuk frame penuh, menunjuk papan
  // sebelum "tulisan" (26,12); kamera dorong masuk mengikuti jarinya.
  '6A': (f,l,s) => adegan(s,null,null,[1.65,1.35,-7.7],
    [jalan({ ...DIMAS, expr:'kepo', L:'down', R:'down', R2:'point', rk:P(s,26.02), facing:0.6, look:0.75,
        cr:q(anc(s,26.05)), headTilt:goyangKepala(s,26.1) }, s, 25.23, 25.95, [-0.2,0,-6.1], [0.62,0,-6.45])],
    { ...tutup(s), ...daun(s,-1.35,-4.9,0.5) },
    { ap:0.0013, light:PAGI, keys:[[25.23,[-0.35,1.42,-3.5],[1.32,1.35,-7.7],50,1.5],[26.05,[-0.1,1.5,-4.05],[1.38,1.35,-7.7],48,0,'halus'],
      [27.0,[0.02,1.54,-4.3],[1.38,1.35,-7.7],48,-0.5,'lin']] }),
  // 6B Papan terbaca penuh: Dimas kecil di kiri bawah (tidak menutupi papan),
  // tersentak sebelum "Tutup" (27,05), menunduk sebelum "Capek nagih" (27,82).
  '6B': (f,l,s) => adegan(s,null,null,[1.55,1.45,-8.4],
    [m({ ...DIMAS, expr:'panikDimas', L:'down', R:'down', sweat:1, blink:s>26.98&&s<27.6?0:undefined,
        nd:q(2+12*E(s,27.72,28.3)), cr:q(anc(s,26.98)+reda(s,27.4)), headTilt:goyangKepala(s,27.05) },[0.35,0,-7.0]),
     ...daunJatuh(s,27.6,2.2,2.8,-6.4)],
    { ...tutup(s), ...daun(s,-1.15,-5.2,0.45) },
    { ap:0.0014, light:PAGI, shake:kick(s,27.02,0.006), keys:[[27.0,[-0.32,1.48,-3.9],[1.38,1.45,-8.4],50,-1.5],
      [27.18,[-0.14,1.54,-4.4],[1.42,1.45,-8.4],47,1,'snap'],[29.17,[-0.04,1.58,-4.6],[1.42,1.42,-8.4],47,0.5,'lin']] }),
  // 7A Berdiri lama: terkunci sunyi. Hanya napas, bahu makin turun, daun jatuh,
  // papan bergoyang sangat pelan. Napas sebelum keputusan.
  '7A': (f,l,s) => adegan(s,[-0.35,1.3,-3.65],[-0.2,1.34,-3.95],[0.95,1.15,-7.6],
    [m(Bk({ ...DIMAS, expr:'sad', L:'blkB', R:'blkB', nd:q(10+8*E(s,29.85,30.9)),
        cr:q(4*E(s,29.85,30.9)-5*dip(s,30.95,4)) }),[0.75,0,-6.55]),
     ...daunJatuh(s,29.5,1.8,2.7,-5.6), ...daunJatuh(s,30.4,-1.3,2.9,-6.4,0.28)],
    { ...tutup(s), ...daun(s,1.8,-4.8,0.55) },
    { t0:29.17,t1:31.27,ap:0.0012,light:mixL(MENDUNG,PAGI,E(s,30.9,31.27)*0.4),hand:0,roll:0 }),
  // 8A Pulang: berjalan ke kamera 1,35 m/dtk seirama JL (kaki tidak meluncur),
  // kamera mundur seirama + naik-turun langkah; warga latar menoleh.
  '8A': (f,l,s) => { const z=-6.55+1.35*(s-31.27), j=JL(s), bob=q(0.012*abs(sin(s*6.4)),3);
    return adegan(s,null,null,[0.25,1.1,z-1.2],
    [m({ ...DIMAS, expr:'fokus', ...j, L:'down', R:'down', nd:q(8-8*E(s,31.9,32.4)) },[0.25,0,z]),
     ...wargaDi(s,31.0,[[0,1.55,-8.8,'kepo'],[3,-1.25,-10.4,'kepo']])],
    { ...tutup(s), ...daun(s,-1.5,-3.9,0.5) },
    { ap:0.0013, hand:1.2, keys:[[31.27,[0.3,1.3+bob,-6.55+4.55],[0.25,1.1,-7.75],50,1.2],
      [32.6,[0.42,1.36+bob,z+4.55],[0.25,1.1,z-1.2],50,-1.2,'lin']] }); },
  // 8B Ambil celengan DI KAMAR DIMAS (revisi U4+U8): celengan diraih sebelum
  // "celengan" (32,98), diguncang lalu DIBUKA di kamar (33,18, PYAR!), uang
  // kertas/koin keluar ke meja, Dimas memegang UANGNYA (33,38) dan celengan
  // pecah tertinggal di meja. Yang dibawa ke warung uang, bukan celengan utuh.
  '8B': (f,l,s) => { const ambil = s>=33.02, buka = s>=33.14, pegangUang = s>=33.32;
    // Uang meja muncul kecil lalu membesar DI ATAS permukaan meja kanan
    // (permukaan y=0,815, tapak meja x 12,0..13,25, z -9,36..-8,74);
    // skala dibatasi agar bidang uang tidak menyeberang ke badan Dimas.
    const tuang = q(0.35+0.6*clamp((s-33.14)/0.18,0,1),3);
    return adegan(s,null,null,[12.12,1.02,-8.7],
    [m({ ...DIMAS, expr:pegangUang?'relief':'fokus', L:'down', L2:'carry', lk:P(s,33.0),
        R:'reach', R2:'hold', rk:q(0.12+0.88*E(s,33.26,33.4)),
        ...(pegangUang?{hr:'uangBanyak'}:ambil&&!buka?{hr:'celengan'}:{}),
        wa:q(8*sin(s*22)*E(s,33.05,33.14)*(1-E(s,33.2,33.3))),
        nd:q(12-9*E(s,33.05,33.45)), facing:0.55, look:0.7,
        cr:q(anc(s,32.92)+reda(s,33.3)), headTilt:goyangKepala(s,33.08) },[11.78,0,-8.28]),
     ...(ambil?[]:[X('fxSpark',{k:0.6},[12.55,1.12,-9.05],0.22)]),
     ...TX('PYAR!', [12.62,1.66,-8.95], 0.3, '#ffd23a', s-33.16, 0.36)],
    { kamarDimas:{ p:[12,0,-8], r:[0,0,0] },
      ...(buka?{ celenganPecah:{ p:[12.52,0.82,-9.12], r:[0,-0.12,0], s:0.92 } }
        :ambil?{}
        :{ celenganBesar:{ p:[12.52,0.815,-9.05], r:[0,-0.12,0], s:0.92 } }), // kartu sama dengan celengan di tangan, cukup besar terbaca
      ...(buka?{ tumpukanUang:{ p:[12.92,0.82,-8.98], r:[0,0.15,0], s:tuang } }:{}) },
    { ap:0.0015, light:PAGI, shake:kick(s,33.16,0.004), keys:[[32.6,[11.55,1.78,-4.0],[12.12,0.98,-8.75],56,-2],
      [33.0,[11.66,1.84,-4.4],[12.16,0.98,-8.75],54,1,'snap'],
      [33.57,[11.76,1.86,-4.6],[12.18,1.0,-8.75],54,0.5,'lin']] }); },
  // 8C Bayar semuanya: UANG hasil celengan diserahkan, berpindah tangan sebelum
  // "semuanya" (34,38); Pak RT + ojek menyaksikan, Bu Sari menerima uangnya.
  '8C': (f,l,s) => { const pindah = s>=34.32; return adegan(s,null,null,[1.35,1.15,-8.0],
    [m({ ...DIMAS, expr:pindah?'relief':'pasrah', L:'down', R:'fwd', R2:'open', rk:P(s,34.38),
        ...(pindah?{}:{hr:'uangBanyak'}), facing:0.6, look:0.75, cr:q(anc(s,34.3)+reda(s,34.75)),
        headTilt:goyangKepala(s,34.4) },[0.55,0,-7.35]),
     m({ ...SARI, expr:pindah?'ramah':'kagum', L:'open', R:'reach', R2:'carry', rk:P(s,34.4),
        ...(pindah?{hr:'uangBanyak'}:{}), facing:-0.5, look:-0.65, cr:q(anc(s,34.32)), headTilt:goyangKepala(s,34.42) },SARI_SAMPING),
     m({ ...RT, expr:'kepo', L:'hip', R:'down', R2:'up', rk:P(s,34.55), headTilt:goyangKepala(s,34.5) },[-0.05,0,-7.3]),
     m({ ...OJEK, expr:'kepo', L:'down', R:'down', R2:'up', rk:P(s,34.68), headTilt:goyangKepala(s,34.62) },[-0.78,0,-8.4])],
    { ...KOSONG, ...MOTOR, ...daun(s,1.85,-4.9,0.55) },
    { ap:0.0012, keys:[[33.57,[-1.45,1.56,-2.55],[1.05,1.15,-8.0],52,1.5],[34.32,[-1.2,1.64,-3.15],[1.08,1.15,-8.0],50,0,'halus'],
      [35.2,[-1.1,1.68,-3.35],[1.08,1.15,-8.0],50,-0.5,'lin']] }); },
  // 9A Buka lagi: warga kembali berurutan, tangan terangkat, cahaya menghangat
  // sebelum "buka lagi" (36,47); kamera lebar terdesak mundur oleh keramaian.
  '9A': (f,l,s) => adegan(s,null,null,[0.55,1.05,-8.3],
    [m({ ...DIMAS, expr:'relief', L:'down', R:'down', R2:'up', rk:P(s,36.4), cr:q(anc(s,36.4)+reda(s,36.85)), headTilt:goyangKepala(s,36.5) },[0.65,0,-7.35]),
     m({ ...SARI, expr:'ramah', L:'open', R:'serve', cr:q(6*dip(s,36.45,6)) },SARI_BELAKANG),
     m({ ...RT, expr:'nyengir', L:'hip', R:'down', R2:'up', rk:P(s,36.55) },[-0.15,0,-6.9]),
     m({ ...OJEK, expr:'nyengir', L:'down', R:'down', R2:'up', rk:P(s,36.68) },[-0.75,0,-7.7]),
     ...wargaDi(s,35.45,[[0,1.75,-6.35,'nyengir','up'],[1,-1.15,-8.6,'ramah'],[3,1.28,-7.65,'ramah','up'],[5,0.75,-10.35,'nyengir']])],
    { ...BUKA, ...MOTOR_KERUMUNAN, ...daun(s,1.9,-3.4,0.7), ...daun2(s,-1.8,-4.0,0.55) },
    { ap:0.0006, light:mixL(PAGI,SIANG,E(s,35.2,36.6)), keys:[[35.2,[-0.6,2.05,-1.55],null,56,-1],
      [36.45,[-0.85,2.45,-1.0],null,56,0.5,'halus'],[37.37,[-0.92,2.6,-0.8],null,56,0,'lin']] }),
  // 9B Bu Sari tersenyum: senyum + anggukan kecil sebelum "tersenyum" (37,89),
  // Dimas lega menoleh; fokus pindah ke Bu Sari.
  '9B': (f,l,s) => adegan(s,null,null,[2.55,1.3,-8.9],
    [m({ ...SARI, expr:'ramah', L:'down', R:'serve', facing:-0.4, look:-0.55,
        nd:q(7*sin((s-37.85)*6)*E(s,37.85,38.0)*(1-E(s,38.35,38.75))), headTilt:goyangKepala(s,37.9) },SARI_SAMPING),
     m({ ...DIMAS, expr:'relief', L:'down', R:'down', facing:q(0.2+0.4*P(s,37.82)), look:q(0.3+0.45*P(s,37.8)),
        cr:q(reda(s,38.0)) },[0.82,0,-7.05])],
    { ...BUKA, ...daun(s,-0.7,-6.1,0.45) },
    { ap:0.0015, foc:[2.45,1.35,-9.6], keys:[[37.37,[0.35,1.5,-4.15],[2.25,1.3,-8.9],52,1.5],[37.9,[0.58,1.58,-4.65],[2.3,1.3,-8.9],50,0,'halus'],
      [38.77,[0.66,1.62,-4.8],[2.3,1.3,-8.9],50,-0.5,'lin']] }),
  // 10A "Kopi, Mas Dimas?" (38,81): Bu Sari mengangkat gelas kopi, balon muncul,
  // Dimas terkejut senang sebelum namanya disebut (39,34).
  '10A': (f,l,s) => adegan(s,null,null,[1.55,1.25,-8.0],
    [m({ ...SARI, expr:'talk', open:q(0.25+0.45*abs(sin(s*10))), L:'down', R:'serve', R2:'up', rk:P(s,38.74),
        hr:'kopi', facing:-0.5, look:-0.65, cr:q(anc(s,38.74)), headTilt:goyangKepala(s,38.82) },SARI_SAMPING),
     m({ ...DIMAS, expr:s<39.28?'kepo':'kagum', L:'down', R:'down', facing:0.55, look:0.7,
        blink:s>39.28?0:undefined, cr:q(anc(s,39.28)+reda(s,39.65)), headTilt:goyangKepala(s,39.34) },[0.65,0,-7.35]),
     ...balon('KOPI,\nMAS DIMAS?', [1.8,2.62,-7.6], 0.48, s-38.78, { n:1+Math.floor(Math.max(0,s-38.78)/0.22), f:0.5 })],
    { ...BUKA, ...daun(s,-1.35,-5.2,0.5) },
    { ap:0.0014, keys:[[38.77,[-0.25,1.4,-3.6],[1.35,1.25,-8.0],50,-1.5],[38.95,[0.0,1.48,-4.1],[1.4,1.25,-8.0],48,0.5,'snap'],
      [40.03,[0.1,1.52,-4.25],[1.4,1.25,-8.0],48,0,'lin']] }),
  // 10B Mengangguk: ancang-ancang, anggukan besar kelewatan sebelum "mengangguk" (40,44),
  // lalu reda; Bu Sari tersenyum menunggu.
  '10B': (f,l,s) => adegan(s,null,null,[0.95,1.28,-7.0],
    [m({ ...DIMAS, expr:'ngangguk', L:'down', R:'down', facing:0.45, look:0.6,
        nd:q(kv(s,[[40.03,0],[40.3,-3,'halus'],[40.48,17,'snap'],[40.72,5,'halus'],[40.92,13,'halus'],[41.1,6,'halus']])),
        cr:q(anc(s,40.4)+reda(s,40.8)), headTilt:goyangKepala(s,40.5) },[0.65,0,-7.35]),
     m({ ...SARI, expr:'ramah', L:'down', R:'serve', hr:'kopi', facing:-0.5, look:-0.65,
        headTilt:goyangKepala(s,40.55) },SARI_SAMPING)],
    { ...BUKA, ...daun(s,1.85,-5.2,0.5) },
    { ap:0.0016, keys:[[40.03,[-0.08,1.38,-3.9],null,50,1.5],[40.45,[0.14,1.45,-4.35],null,47,-0.5,'snap'],
      [41.1,[0.22,1.48,-4.5],null,47,0,'lin']] }),
  // 10C "Bayar sekarang, Bu" (41,13): uang terangkat sebelum kata "Bayar",
  // berpindah tangan sebelum "sekarang" (41,50), Bu Sari kagum.
  '10C': (f,l,s) => { const pindah = s>=41.46; return adegan(s,null,null,[1.6,1.2,-8.0],
    [m({ ...DIMAS, expr:'talk', open:q(0.25+0.45*abs(sin(s*10))), L:'down', R:'down', R2:'fwd', rk:P(s,41.06),
        ...(pindah?{}:{hr:'uang'}), facing:0.6, look:0.75, cr:q(anc(s,41.06)+reda(s,41.7)),
        headTilt:goyangKepala(s,41.16) },[0.6,0,-7.35]),
     m({ ...SARI, expr:'kagum', L:'down', R:'serve', R2:'reach', rk:P(s,41.3),
        ...(pindah?{hr:'uang'}:{hr:'kopi'}), facing:-0.5, look:-0.65, cr:q(anc(s,41.42)),
        headTilt:goyangKepala(s,41.5) },SARI_SAMPING),
     ...balon('BAYAR\nSEKARANG, BU', [1.05,2.2,-7.0], 0.46, s-41.1, { n:1+Math.floor(Math.max(0,s-41.1)/0.22), f:-0.5 })],
    { ...BUKA, ...daun(s,-1.3,-5.3,0.5) },
    { ap:0.0014, keys:[[41.1,[-0.05,1.4,-3.75],[1.4,1.2,-8.0],50,-1.5],[41.45,[0.22,1.49,-4.3],[1.45,1.2,-8.0],48,0.5,'snap'],
      [42.27,[0.32,1.52,-4.45],[1.45,1.2,-8.0],48,0,'lin']] }); },
  // 11A Pertanyaan ke penonton: Dimas berbalik dan membuka dua tangan
  // mengajak penonton sebelum "Kalau" (42,34); ayunan ajakan kedua sebelum
  // "tutup" (43,69). Revisi U3: tanpa tunjuk billboard yang terbaca menyamping.
  '11A': (f,l,s) => adegan(s,null,null,[0.85,1.28,-7.2],
    [m({ ...DIMAS, expr:'ramah', L:'down', L2:'open', lk:P(s,42.27), R:'down', R2:'open', rk:P(s,42.29),
        wa:q(10*dip(s,43.62,7)), wb:q(-10*dip(s,43.62,7)), facing:q(0.45-0.45*P(s,42.27)), look:q(0.55-0.55*P(s,42.25)),
        cr:q(anc(s,42.28)+reda(s,42.75)), headTilt:goyangKepala(s,42.36) },[0.7,0,-6.55]),
     m({ ...SARI, expr:'ramah', L:'down', R:'serve', cr:q(5*dip(s,43.65,6)) },SARI_SAMPING),
     ...wargaDi(s,42.0,[[0,1.8,-7.1,'nyengir'],[2,-0.75,-8.2,'kepo']])],
    { ...BUKA, ...daun(s,-1.4,-4.8,0.55) },
    { ap:0.0014, keys:[[42.27,[0.0,1.36,-3.55],null,50,1.5],[42.45,[0.24,1.44,-4.05],null,47,-0.5,'snap'],
      [44.1,[0.34,1.48,-4.25],null,47,0,'lin']] }),
  // 11B Warga menoleh ke penonton berurutan sebelum "diam saja" (45,02),
  // lalu hening: semua diam menatap kamera, hanya napas + daun.
  '11B': (f,l,s) => { const toleh = (t) => q(0.55*(1-P(s,t)),3); return adegan(s,null,null,[0.85,1.1,-8.2],
    [m({ ...DIMAS, expr:'bingung', L:'hip', R:'down', facing:toleh(44.9), look:toleh(44.88),
        cr:q(anc(s,44.95)), headTilt:goyangKepala(s,45.02) },[0.75,0,-6.55]),
     m({ ...RT, expr:'kepo', L:'hip', R:'point', R2:'down', rk:P(s,45.1), facing:toleh(45.02), look:toleh(45.0) },[-0.35,0,-7.1]),
     m({ ...OJEK, expr:'kepo', L:'down', R:'down', facing:toleh(45.14), look:toleh(45.12) },[-1.0,0,-8.5]),
     m({ ...SARI, expr:'bingung', L:'hip', R:'down', facing:toleh(45.24), look:toleh(45.22) },SARI_SAMPING),
     ...wargaDi(s,44.55,[[0,1.8,-7.1],[1,-1.25,-9.5],[3,1.7,-8.5],[4,-0.45,-10.4]]),
     ...daunJatuh(s,45.3,1.9,2.7,-5.4)],
    { ...BUKA, ...MOTOR_KERUMUNAN, ...daun(s,1.9,-4.0,0.65), ...daun2(s,-1.8,-4.6,0.5) },
    { ap:0.0008, hand:0.35, keys:[[44.1,[-1.05,1.84,-1.85],null,52,-1],[45.02,[-0.8,2.02,-2.55],null,52,0,'halus'],
      [45.77,[-0.68,2.1,-2.75],null,52,0.5,'lin']] }); },
  // 11C Penutup hangat: Dimas mengangkat kopi (toast) sebelum "membukanya" (46,44),
  // warga melambai, cahaya menghangat ke sore, kamera mundur pelan. Rima visual kail.
  '11C': (f,l,s) => adegan(s,null,null,[1.35,1.2,-8.0],
    [m({ ...DIMAS, expr:'ramah', L:'down', R:'hold', R2:'up', rk:P(s,46.36), hr:'kopi', facing:0.35, look:0.45,
        cr:q(anc(s,46.36)+reda(s,46.9)), headTilt:goyangKepala(s,46.46) },[0.6,0,-7.35]),
     m({ ...SARI, expr:'ramah', L:'down', R:'serve', R2:'up', rk:P(s,46.5), facing:-0.4, look:-0.5,
        wa:q(10*sin(s*7)*E(s,46.55,46.8)) },SARI_SAMPING),
     m({ ...RT, expr:'nyengir', L:'hip', R:'up', wa:q(12*sin(s*7.5+1)*E(s,46.5,46.75)) },[-0.58,0,-7.5]),
     ...wargaDi(s,45.6,[[0,1.85,-7.2,'nyengir','up'],[3,-1.05,-8.9,'ramah','up']])],
    { ...BUKA, ...daun(s,1.9,-4.8,0.55), ...daun2(s,-1.7,-5.2,0.45) },
    { ap:0.0012, light:mixL(SIANG,SORE,E(s,45.77,47.73)*0.45), keys:[[45.77,[-0.55,1.56,-3.4],null,52,1],
      [46.44,[-0.35,1.64,-3.85],null,51,0,'halus'],[47.73,[-0.25,1.7,-4.1],null,51,-0.5,'lin']] }),
};

const LAIN = {
  THUMB: () => adegan(0,[-0.15,1.55,-3.3],[0.05,1.62,-3.7],[1.15,1.35,-7.8],
    [m({ ...DIMAS, expr:'panikDimas', L:'down', R:'point', sweat:1, na:1, blink:0 },[0.65,0,-6.45]),
     m({ ...SARI, expr:'pasrah', L:'hip', R:'down', na:1, blink:0 },SARI_SAMPING)],
    { ...tutup(0), ...daun(0,-1.35,-4.7,0.55) }, { ap:0.0008, hand:0 }),
  DIMAS: potret({ ...DIMAS, expr:'ramah', L:'down', R:'hold', hr:'kopi' }, [0.35,0,-6.55], { world:{ p:{ ...BUKA, ...daun(0,-1.45,-4.9,0.5) } } }),
  DIMAS_BELAKANG: potret(Bk({ ...DIMAS, expr:'sad', L:'blkB', R:'blkB' }), [0.35,0,-6.55], { world:{ p:{ ...tutup(0), ...daun(0,1.8,-4.9,0.5) } } }),
  SARI: potret({ ...SARI, expr:'ramah', L:'hold', hl:'bukuUtang', R:'serve' }, [0.35,0,-6.55], { world:{ p:{ ...BUKA, ...daun(0,-1.45,-4.9,0.5) } } }),
  RT: potret({ ...RT, expr:'songong', L:'hip', R:'point' }, [0.35,0,-6.55], { world:{ p:{ ...BUKA, ...daun(0,1.8,-4.9,0.5) } } }),
  OJEK: potret({ ...OJEK, expr:'nyengir', L:'down', R:'up' }, [0.35,0,-6.55], { world:{ p:{ ...SEPIW, ...MOTOR, ...daun(0,-1.45,-4.9,0.5) } } }),
};
export const { SHOTS, shotAt, camAt, dofAt, lightFor, actorsAt, worldAt } = film({ TOTAL, ST, TR, N, cahaya: SIANG, lain: LAIN });
