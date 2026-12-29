// story.js — "Persiapan Dimas Kalah Sama Hujan" (VO 45,244063 dtk, 1359 frame, 18 shot).
// Timing kata dari faster-whisper lokal; potongan 0-3 frame sebelum kata pertama shot.
// Tokoh orisinal yang sama dari Warung Tutup; VO tidak diubah.
import { clamp, lerp, sin, abs, mixL, kv, q, E, pop, ring, kick, dip, cam, K, m, Bk, JL, balon, TX, bunga, potret, film, rig, pz } from './director.js';
import { SIANG, MENDUNG, HUJAN, lampuMuka } from './lighting.js';

export const TOTAL = 1359;
const ST = [["S01",0],["S02",114],["S03",138],["S04",198],["S05",270],["S06",420],["S07",486],["S08",540],["S09",582],["S10",624],["S11",708],["S12",864],["S13",921],["S14",1026],["S15",1107],["S16",1161],["S17",1239],["S18",1290]];
const TR = { S02:['W',0,-1], S03:['W',1,0], S04:['W',-1,0], S05:['W',0,1], S06:['Z'], S07:['W',-1,0.2], S08:['W',1,0], S09:['W',-1,0], S10:['W',-1,0.2], S11:['Z'], S12:['Z'], S13:['W',1,0], S14:['W',0,-1], S15:['Z'], S16:['Z'], S17:['W',0,-1], S18:['Z'] };

const DIMAS = { cloth:'#2e9e57', pant:'#8a5a34', skin:'#d99a6c', hat:'none', h1:'rambut', hb:'rambutB', rb:'B', bx:'mDaun', mid:'celanaDimas', shoe:'#2b2140', seed:11 };
const DIMAS_SIAP = { ...DIMAS, cloth:'#f2c230', bx:'jasHujan', h0:'tudungJas', mid:'celanaPlastik', hr:'payungDimas' };
const DIMAS_JAS = { ...DIMAS_SIAP, hr:undefined };
const DIMAS_BASAH = { ...DIMAS, cloth:'#1f7a42', rb:'O', bx:'mDaunBasah', mid:'celanaPlastik', plastikSatu:1 };
const SARI = { cloth:'#8a4a8a', pant:'#5a3a5a', skin:'#e2a878', hat:'hijab', scarf:'#d94f70', bx:'daster', apron:'#fff3d6', shoe:'#7a4a2c', seed:6 };
const RT = { cloth:'#f2efe6', pant:'#2f8f6a', skin:'#c98a5e', hat:'none', h1:'peci', hb:'peci', mid:'sarung', stache:'#e8e4da', specs:1, shoe:'#7a4a2c', seed:3 };
const OJEK = { cloth:'#f0b02a', pant:'#2b2f45', skin:'#d99a6c', hat:'none', h1:'helm', hb:'hbO', bx:'ojolBx', shoe:'#2b2140', seed:8 };
const WARGA = [
  { cloth:'#ef7f5a', pant:'#4a4460', skin:'#e2a878', hat:'none', h1:'rambut', hb:'rambutB', rb:'A', hair:'#5a3b2a', seed:7 },
  { cloth:'#6f8fe0', pant:'#3b3f5e', skin:'#d99a6c', hat:'none', h1:'rambut', hb:'rambutB', rb:'E', hair:'#2a2230', specs:1, seed:4 },
  { cloth:'#e2473f', pant:'#4a4460', skin:'#c98a5e', hat:'none', h1:'topiBis', hb:'topiBisB', topi:'#2f8f86', hair:'#241c22', seed:9 },
  { cloth:'#8a5cf0', pant:'#3b3f5e', skin:'#e8b488', hat:'hijab', scarf:'#3f8fcf', seed:12 },
  { cloth:'#f7f4ea', pant:'#c98a5e', skin:'#c98a5e', hat:'bald', hair:'#e8e4da', bx:'singlet', mid:'sarung', stache:'#e8e4da', seed:5 },
  { cloth:'#2fbf9a', pant:'#4a4460', skin:'#d8a078', hat:'none', h0:'cepol', h1:'rambut', hb:'rambutB', rb:'I', hair:'#2a2230', ikat:'#ffd23a', seed:14 },
];

const WARUNG = { warungHujan:{ p:[2.05,0.12,-11.1], r:[0,-0.18,0], s:0.92 } }; // mundur 0,55: baris belakang neduh di depan counter, bukan menembusnya (collide 2026-12-29)
const MOTOR = { motorA:{ p:[-0.85,0.12,-6.9], r:[0,1.1,0] } };
const PARKIR = { mobilB:{ p:[-5.0,0,-14] }, mobilG:{ p:[-8.45,0,-6], r:[0,Math.PI,0] }, angkot:{ p:[-8.4,0,-17], r:[0,Math.PI,0] } };
const LOK = { ...WARUNG, ...MOTOR, ...PARKIR, termosHD:{ p:[1.72,1.07,-10.23], r:[0,-0.18,0] }, emberHujan:{ p:[-0.95,0.12,-8.15] }, kardusG:{ p:[4.35,0.12,-8.7], r:[0,0.5,0] } };
const DIMAS_P = [0.45,0.12,-7.2], SARI_P = [1.8,0.12,-8.55], RT_P = [-0.2,0.12,-8.55], OJEK_P = [-1.2,0.12,-8.55];
const WARGA_P = [[0.8,-8.55],[1.3,-9.55],[-0.7,-9.55],[2.3,-9.55],[0.3,-9.55],[2.8,-8.55]];

const adegan = (s, look, act, world, o = {}) => ({
  cam: o.keys ? K(s, o.keys.map(([t,p,l,f,r,e]) => [t, cam(p, l || look, f ?? o.fov ?? 46, r ?? 0), e || 'io']))
    : cam(o.camP || [0.3,1.55,-3.4], look, o.fov ?? 46, o.roll ?? 0),
  foc: o.foc || look, ap: o.ap ?? 0.0012, sh: o.sh || [0.5,0,-8], hand: o.hand ?? 1,
  ...(o.light ? { light:o.light } : {}), ...(o.shake ? { shake:o.shake } : {}),
  world: { p: world, t:s, hujan:o.hujan ?? 1, pusat:o.pusat || [0.4,0,-7.5], malam:o.malam ?? 0.55 },
  act,
});
const P = (s,t,d=0.22) => q(clamp(pop(s,t,d,1.5),0,1),3);
const anc = (s,t) => q(10*dip(s,t-0.17,7) - 6*dip(s,t,9));
const reda = (s,t) => q(7*dip(s,t+0.12,5));
const kepala = (s,t) => q(5*ring(s,t,1.8,3.5));
const cahayaHujan = (geser=[0.2,-7.2], pendar=1.25) => ({ ...HUJAN, mutu:{ ...HUJAN.mutu, genang:0.82, geser, pendar, neon:1.15 }, titik:[{ c:'#ffb060', i:18, p:[2.55,2.25,-9.9], d:8 }, lampuMuka(0.45,-7.2,0.12,6)] });

function warga(s, t0, mode='neduh') {
  return WARGA.map((w,i) => {
    const [x,z] = WARGA_P[i], tiba = P(s,t0+i*0.13,0.3);
    const tepuk = mode === 'tepuk';
    return m({ ...w, expr: tepuk ? (i%2?'nyengir':'ramah') : (i%3===0?'kepo':i%3===1?'bingung':'ramah'),
      L: tepuk?'clap':(i%2?'hip':'cross'), R: tepuk?'clap':(i%2?'down':'cross'),
      wa: tepuk?q(13*sin(s*9+i*1.7)):undefined, wb: tepuk?q(-13*sin(s*9+i*1.7+0.4)):undefined,
      facing:q(-0.32*tiba), look:q(-0.45*tiba), headTilt:kepala(s,t0+i*0.13), cr:q(4*dip(s,t0+i*0.13,6)) }, [x,0.12,z]);
  });
}
function kerumunan(s, t0, mode='neduh') {
  const tepuk = mode === 'tepuk';
  return [
    m({ ...SARI, expr:tepuk?'ramah':'kepo', L:tepuk?'clap':'down', R:tepuk?'clap':'serve', wa:tepuk?q(12*sin(s*9.2)):undefined, wb:tepuk?q(-12*sin(s*9.2+0.4)):undefined, facing:-0.35, look:-0.5, headTilt:kepala(s,t0) }, SARI_P),
    m({ ...RT, expr:tepuk?'nyengir':'kepo', L:tepuk?'clap':'hip', R:tepuk?'clap':'down', wa:tepuk?q(12*sin(s*8.7+1)):undefined, wb:tepuk?q(-12*sin(s*8.7+1.4)):undefined, facing:-0.25, look:-0.35, headTilt:kepala(s,t0+0.1) }, RT_P),
    m({ ...OJEK, expr:tepuk?'nyengir':'bingung', L:tepuk?'clap':'down', R:tepuk?'clap':'down', wa:tepuk?q(12*sin(s*9.5+2)):undefined, wb:tepuk?q(-12*sin(s*9.5+2.4)):undefined, facing:0.25, look:0.35, headTilt:kepala(s,t0+0.2) }, OJEK_P),
    ...warga(s,t0+0.25,mode),
  ];
}
const dimasRig = (s, tokoh, pose, p=DIMAS_P, yaw=0) => rig(s, tokoh, pose, p, 1, { yaw });

const N = {
  // S01 0,00-3,80 "Persiapan Dimas melawan hujan cuma bertahan sepuluh detik."
  S01:(f,l,s)=>{ const u=E(s,1.15,3.1); return adegan(s,[0.45,1.25,-7.2],[
    dimasRig(s,{...DIMAS_SIAP,expr:s<2.55?'jumawa':'ramah'},pz(s,[
      [0,{expr:'jumawa',tL:[398,712,1,98,640],tR:[652,646,1,158,596],ba:-4,bb:4,headTilt:-3,look:0,facing:0,ikut:0.65}],
      [1.28,{expr:'jumawa',tL:[366,656,1,122,606],tR:[662,626,1,166,584],ba:4,bb:-4,headTilt:3,look:0.25,facing:0.15,ikut:0.65},0.42],
      [2.58,{expr:'ramah',tL:[398,706,1,102,632],tR:[650,650,1,154,600],ba:-2,bb:2,headTilt:-2,look:-0.2,facing:-0.1,ikut:0.65},0.45]])),
    ...TX('SIAP!', [0.45,2.62,-7.35], 0.42, '#ffd23a', s-1.3, 0.62),
  ],{...LOK,...bunga(1.75,0.35,-4.7,0.3,0.62)},{hujan:q(0.08+0.5*u),malam:0.35,light:mixL(SIANG,MENDUNG,u),shake:kick(s,1.3,0.006),keys:[
    [0,[-0.55,1.38,-2.55],[0.45,1.18,-7.2],43,2],[1.24,[-0.18,1.44,-2.9],[0.45,1.2,-7.2],42,1,'halus'],[1.42,[0.02,1.52,-3.3],[0.45,1.26,-7.2],41,-2,'snap'],[3.8,[0.08,1.56,-3.45],[0.45,1.28,-7.2],41,-1,'lin']]}); },

  // S02 3,80-4,60 "Heheh," hujan menghantam.
  S02:(f,l,s)=>adegan(s,[0.45,1.35,-7.2],[
    dimasRig(s,{...DIMAS_SIAP,expr:'panikDimas',blink:0},pz(s,[
      [3.8,{expr:'ramah',tL:[398,706,1,102,632],tR:[650,650,1,154,600],payungMiring:0,headTilt:-2,look:-0.2,facing:-0.1}],
      [3.94,{expr:'panikDimas',tL:[330,548,1,150,520],tR:[690,574,1,178,548],payungMiring:-24,ba:7,bb:-7,headTilt:8,look:0.65,facing:0.35},0.16]])),
    ...TX('BYUR!', [0.5,2.42,-7.35], 0.5, '#ffffff', s-3.94, 0.52),
  ],LOK,{hujan:1,light:cahayaHujan(),shake:kick(s,3.94,0.014,0.4),keys:[
    [3.8,[0.08,1.56,-3.45],[0.45,1.28,-7.2],41,-1],[4.02,[0.16,1.48,-3.65],[0.45,1.3,-7.2],42,3,'snap'],[4.6,[0.2,1.52,-3.8],[0.45,1.3,-7.2],42,2,'lin']]}),

  // S03 4,60-6,60 "payung terbalik."
  S03:(f,l,s)=>{ const balik=q(E(s,4.86,5.18)); return adegan(s,[0.55,1.45,-7.2],[
    dimasRig(s,{...DIMAS_SIAP,expr:'panikDimas',payungBalik:balik,payungRusak:s>5.25?1:0,blink:0},pz(s,[
      [4.6,{expr:'panikDimas',tL:[330,548,1,150,520],tR:[690,574,1,178,548],payungMiring:-24,ba:7,bb:-7,headTilt:8,look:0.65,facing:0.35}],
      [5.0,{expr:'panikDimas',tL:[318,612,1,164,566],tR:[706,512,1,190,500],payungMiring:-20,ba:12,bb:-10,headTilt:12,look:0.9,facing:0.5},0.24],
      [5.72,{expr:'bingung',tL:[356,676,1,130,612],tR:[678,586,1,172,556],payungMiring:-16,ba:6,bb:-5,headTilt:7,look:0.55,facing:0.3},0.5]])),
    ...TX('WUSH!', [0.72,2.78,-7.35], 0.48, '#ffffff', s-4.96, 0.58),
  ],LOK,{hujan:1,light:cahayaHujan(),shake:kick(s,4.96,0.012,0.45),keys:[
    [4.6,[0.2,1.52,-3.8],[0.45,1.3,-7.2],42,2],[5.05,[0.36,1.6,-3.95],[0.55,1.36,-7.2],43,-3,'snap'],[6.6,[0.42,1.64,-4.15],[0.55,1.34,-7.2],43,-2,'lin']]}); },

  // S04 6,60-9,00 "Jas hujan sobek di ketiak."
  S04:(f,l,s)=>{ const sobek=s>7.55; return adegan(s,[0.52,1.28,-7.2],[
    dimasRig(s,{...DIMAS_SIAP,expr:sobek?'panikDimas':'bingung',payungBalik:1,payungRusak:1,jasSobek:sobek?1:0,blink:sobek?0:undefined},pz(s,[
      [6.6,{expr:'bingung',tL:[356,676,1,130,612],tR:[678,586,1,172,556],payungMiring:-16,ba:6,bb:-5,headTilt:7,look:0.55,facing:0.3}],
      [7.48,{expr:'panikDimas',tL:[330,612,1,150,566],tR:[724,438,1,198,452],payungMiring:-24,ba:10,bb:-8,headTilt:10,look:0.95,facing:0.55},0.28],
      [8.28,{expr:'pasrah',tL:[374,690,1,116,622],tR:[692,560,1,180,540],payungMiring:-18,ba:5,bb:-4,headTilt:6,nd:8,look:0.6,facing:0.35},0.5]])),
    ...TX('SREK!', [0.3,2.02,-6.8], 0.38, '#ffd23a', s-7.5, 0.72),
  ],LOK,{hujan:1,light:cahayaHujan(),shake:kick(s,7.58,0.01,0.35),keys:[
    [6.6,[0.42,1.64,-4.15],[0.55,1.34,-7.2],43,-2],[7.55,[0.18,1.44,-3.55],[0.52,1.22,-7.2],40,2,'snap'],[9.0,[0.22,1.46,-3.75],[0.52,1.22,-7.2],40,1,'lin']]}); },

  // S05 9,00-14,00 plastik lepas, hanyut, dadah, haa.
  S05:(f,l,s)=>{ const px=kv(s,[[9.0,0.72],[10.15,0.72],[11.45,-0.55,'out'],[14.0,-1.15,'lin']]), pz2=kv(s,[[9.0,-6.95],[10.15,-6.95],[11.45,-6.45,'out'],[14.0,-6.15,'lin']]);
    return adegan(s,[0.25,0.95,-6.9],[
      dimasRig(s,{...DIMAS_SIAP,expr:s<10.1?'bingung':s<12.25?'pasrah':'sad',payungBalik:1,payungRusak:1,jasSobek:1,plastikSatu:s>10.12?1:0},pz(s,[
        [9.0,{expr:'pasrah',tL:[374,690,1,116,622],tR:[692,560,1,180,540],payungMiring:-18,nd:10,look:0.45,facing:0.25}],
        [10.05,{expr:'panikDimas',tL:[330,640,1,148,590],tR:[700,540,1,184,526],payungMiring:-20,nd:18,look:-0.65,facing:-0.4},0.24],
        [11.68,{expr:'pasrah',tL:[318,500,1,164,500],tR:[692,560,1,180,540],payungMiring:-18,nd:5,look:-0.85,facing:-0.55},0.34],
        [13.18,{expr:'sad',tL:[398,712,1,98,640],tR:[660,620,1,166,590],payungMiring:-14,nd:16,look:-0.25,facing:-0.15},0.55]])),
      ...TX('DADAH...', [-0.15,1.72,-6.35], 0.4, '#ffffff', s-11.7, 0.72),
    ],{...LOK,plastikHanyut:{p:[q(px,3),0.16,q(pz2,3)],s:q(0.78*E(s,10.08,10.3),3),r:[0.15,q(0.7+0.5*sin(s*2.2),3),q(0.18*sin(s*3.1),3)]}},{hujan:1,light:cahayaHujan([-0.2,-6.4]),keys:[
      [9.0,[0.46,1.5,-4.75],[0.55,1.3,-7.2],40,1],[10.12,[0.12,0.82,-3.65],[0.28,0.62,-6.9],44,-2,'snap'],[11.75,[-0.28,1.02,-3.25],[-0.05,0.9,-6.55],45,2,'halus'],[14.0,[-0.42,1.42,-3.8],[0.2,1.18,-7.2],44,1,'lin']]}); },

  // S06 14,00-16,20 warga neduh; semua 9 orang kering terlihat.
  S06:(f,l,s)=>adegan(s,[0.55,1.12,-8.8],kerumunan(s,14.02,'neduh'),LOK,{hujan:1,light:cahayaHujan([0.4,-8.4]),ap:0.0007,keys:[
    [14.0,[-0.42,1.42,-3.8],[0.2,1.18,-7.2],44,1],[14.35,[0.35,2.42,-0.85],[0.57,1.02,-8.7],58,-1,'snap'],[16.2,[0.4,2.54,-0.55],[0.57,1.02,-8.7],58,0,'lin']]}),

  // S07 16,20-18,00 cuma Dimas di luar, rambut basah rb O.
  S07:(f,l,s)=>adegan(s,[0.45,1.22,-7.2],[
    dimasRig(s,{...DIMAS_BASAH,expr:'pasrah',hr:'payungDimas',payungBalik:1,payungRusak:1},pz(s,[
      [16.2,{expr:'pasrah',tL:[398,712,1,98,640],tR:[660,620,1,166,590],payungMiring:-14,nd:16,look:0.2,facing:0.1,ikut:0.8}],
      [17.15,{expr:'sad',tL:[404,716,1,96,644],tR:[652,632,1,160,600],payungMiring:-12,nd:20,look:0,facing:0,ikut:0.8},0.55]])),
    ...kerumunan(s,15.4,'neduh'),
  ],LOK,{hujan:1,light:cahayaHujan([0.45,-7.0],1.45),ap:0.001,keys:[
    [16.2,[0.4,2.54,-0.55],[0.65,1.02,-8.7],56,0],[16.48,[-0.34,1.28,-2.85],[0.45,1.18,-7.2],43,2,'snap'],[18.0,[-0.42,1.34,-3.2],[0.45,1.18,-7.2],43,1,'lin']]}),

  // S08 18,00-19,40 Bu Sari memanggil.
  S08:(f,l,s)=>adegan(s,[1.35,1.25,-8.65],[
    rig(s,SARI,pz(s,[
      [18.0,{expr:'kepo',tL:[398,706,1,100,632],tR:[612,660,1,132,610],look:-0.75,facing:-0.5,ikut:0.55}],
      [18.16,{expr:'talk',tL:[390,700,1,104,626],tR:[724,438,1,198,470],look:-0.9,facing:-0.6,headTilt:-5,ikut:0.55},0.22],
      [18.72,{expr:'ramah',tL:[390,700,1,104,626],tR:[724,492,1,198,512],look:-0.9,facing:-0.6,headTilt:4,ikut:0.55},0.34]]),SARI_P),
    dimasRig(s,{...DIMAS_BASAH,expr:'kepo',hr:'payungDimas',payungBalik:1,payungRusak:1},pz(s,[
      [18.0,{expr:'bingung',tL:[398,712,1,98,640],tR:[668,548,1,176,528],payungMiring:-20,look:0.45,facing:0.3,ikut:0.7}],
      [18.18,{expr:'kepo',tL:[386,700,1,104,630],tR:[682,516,1,184,500],payungMiring:-24,look:0.85,facing:0.6,headTilt:kepala(s,18.2),ikut:0.7},0.24]]),[0.5,0.12,-7.2]),
    ...balon('DIMAS,\nSINI!', [1.34,2.8,-8.15], 0.5, s-18.16, {n:1+Math.floor(Math.max(0,s-18.16)/0.22),f:-0.55}),
  ],LOK,{hujan:1,light:cahayaHujan([0.8,-8.2]),keys:[
    [18.0,[-0.3,1.32,-3.55],[0.45,1.22,-7.2],43,1],[18.22,[0.25,1.52,-4.15],[1.25,1.28,-8.65],46,-2,'snap'],[19.4,[0.34,1.56,-4.4],[1.3,1.28,-8.65],46,-1,'lin']]}),

  // S09 19,40-20,80 Pak RT melambai.
  S09:(f,l,s)=>adegan(s,[0.35,1.2,-8.65],[
    rig(s,RT,pz(s,[
      [19.4,{expr:'kepo',tL:[350,650,1,132,600],tR:[610,680,1,128,622],look:-0.25,facing:-0.15,ikut:0.6}],
      [19.56,{expr:'nyengir',tL:[350,650,1,132,600],tR:[724,420,1,188,452],look:-0.45,facing:-0.3,headTilt:5,ikut:0.6},0.22],
      [20.12,{expr:'ramah',tL:[350,650,1,132,600],tR:[688,462,1,176,486],look:-0.45,facing:-0.3,headTilt:-4,ikut:0.6},0.36]]),RT_P),
    m({...SARI,expr:'ramah',L:'down',R:'serve',facing:-0.4,look:-0.55},[2.04,0.12,-8.55]),
    dimasRig(s,{...DIMAS_BASAH,expr:'bingung',hr:'payungDimas',payungBalik:1,payungRusak:1},pz(s,[
      [19.4,{expr:'kepo',tL:[398,712,1,98,640],tR:[672,532,1,180,514],payungMiring:-22,look:0.3,facing:0.2,ikut:0.7}],
      [19.6,{expr:'bingung',tL:[390,704,1,102,634],tR:[686,508,1,186,492],payungMiring:-26,look:-0.35,facing:-0.25,headTilt:kepala(s,19.58),ikut:0.7},0.26]]),[0.55,0.12,-7.2]),
  ],LOK,{hujan:1,light:cahayaHujan([0.3,-8.2]),keys:[
    [19.4,[0.34,1.56,-4.4],[1.3,1.28,-8.65],46,-1],[19.62,[-0.22,1.48,-4.0],[0.35,1.22,-8.65],46,2,'snap'],[20.8,[-0.3,1.52,-4.25],[0.35,1.22,-8.65],46,1,'lin']]}),

  // S10 20,80-23,60 ojol menunjuk motor mogok; motor utuh kiri-depan.
  S10:(f,l,s)=>adegan(s,[-0.65,1.05,-7.65],[
    rig(s,OJEK,pz(s,[
      [20.8,{expr:'bingung',tL:[398,706,1,100,632],tR:[612,680,1,128,622],look:-0.55,facing:-0.35,ikut:0.5}],
      [21.55,{expr:'panikDimas',tL:[282,542,1,182,522],tR:[650,700,1,160,626],look:-0.95,facing:-0.65,headTilt:-6,ikut:0.5},0.28],
      [22.55,{expr:'pasrah',tL:[300,580,1,172,556],tR:[650,700,1,160,626],look:-0.85,facing:-0.55,headTilt:4,ikut:0.5},0.5]]),[-1.5,0.12,-8.55]),
    dimasRig(s,{...DIMAS_BASAH,expr:'kepo',hr:'payungDimas',payungBalik:1,payungRusak:1},pz(s,[
      [20.8,{expr:'bingung',tL:[398,712,1,98,640],tR:[672,532,1,180,514],payungMiring:-22,look:-0.3,facing:-0.2,ikut:0.7}],
      [21.6,{expr:'kepo',tL:[356,660,1,134,606],tR:[686,508,1,186,492],payungMiring:-26,look:-0.8,facing:-0.55,headTilt:kepala(s,21.64),ikut:0.7},0.28]]),[0.18,0.12,-7.35]),
    ...TX('MOGOK!', [-0.5,1.92,-6.95], 0.5, '#ff6a4a', s-22.3, 0.95),
  ],LOK,{hujan:1,light:cahayaHujan([-0.7,-7.0]),shake:kick(s,22.62,0.007,0.3),keys:[
    [20.8,[-0.3,1.52,-4.25],[0.35,1.22,-8.65],46,1],[21.62,[-0.55,1.34,-3.15],[-0.48,1.02,-7.55],52,-2,'snap'],[23.6,[-0.62,1.42,-3.5],[-0.48,1.02,-7.55],52,-1,'lin']]}),

  // S11 23,60-28,80 kopi belum sampai; semua menatap Dimas basah.
  S11:(f,l,s)=>adegan(s,[0.75,1.12,-8.35],[
    dimasRig(s,{...DIMAS_BASAH,expr:s<26.45?'bingung':'pasrah',hr:'payungDimas',payungBalik:1,payungRusak:1},pz(s,[
      [23.6,{expr:'bingung',tL:[398,712,1,98,640],tR:[672,532,1,180,514],payungMiring:-22,look:0.2,facing:0.12,ikut:0.7}],
      [25.3,{expr:'bingung',tL:[390,704,1,102,634],tR:[682,516,1,184,500],payungMiring:-25,look:0.7,facing:0.45,ikut:0.7},0.4],
      [26.6,{expr:'pasrah',tL:[398,712,1,98,640],tR:[668,540,1,176,522],payungMiring:-20,nd:14,look:0.45,facing:0.3,headTilt:kepala(s,26.56),ikut:0.7},0.45]])),
    ...kerumunan(s,23.62,'neduh'),
  ],{...LOK,nampanHD:{p:[2.85,0.99,-10.27],r:[0,-0.28,0]}},{hujan:1,light:cahayaHujan([0.55,-7.8],1.5),ap:0.0008,keys:[
    [23.6,[-0.62,1.42,-3.5],[-0.48,1.02,-7.55],52,-1],[24.0,[0.32,2.42,-0.8],[0.57,1.02,-8.55],58,1,'snap'],[26.55,[0.38,2.52,-0.55],[0.57,1.02,-8.55],58,0,'halus'],[28.8,[0.42,2.6,-0.35],[0.57,1.02,-8.55],58,-1,'lin']]}),

  // S12 28,80-30,70 ya sudah, sekalian saja.
  S12:(f,l,s)=>adegan(s,[0.45,1.3,-7.2],[
    dimasRig(s,{...DIMAS_BASAH,expr:s<29.55?'pasrah':'fokus',hr:'payungDimas',payungBalik:1,payungRusak:1,blink:s>29.55?0:undefined},pz(s,[
      [28.8,{expr:'pasrah',tL:[398,712,1,98,640],tR:[660,620,1,166,590],payungMiring:-14,nd:18,look:0,facing:0,ikut:0.85}],
      [29.58,{expr:'fokus',tL:[356,612,1,140,566],tR:[676,586,1,176,552],payungMiring:-20,nd:2,ba:-5,bb:5,headTilt:-3,look:0.15,facing:0.08,ikut:0.85},0.36],
      [30.25,{expr:'nyengir',tL:[340,560,1,154,536],tR:[690,552,1,184,532],payungMiring:-14,nd:-4,ba:-7,bb:7,headTilt:-5,look:0.2,facing:0.1,ikut:0.85},0.34]])),
  ],LOK,{hujan:1,light:cahayaHujan([0.45,-6.9],1.55),keys:[
    [28.8,[0.42,2.6,-0.35],[0.65,1.02,-8.55],56,-1],[29.05,[-0.24,1.4,-2.95],[0.45,1.24,-7.2],42,2,'snap'],[30.7,[-0.3,1.46,-3.3],[0.45,1.24,-7.2],42,1,'lin']]}),

  // S13 30,70-34,20 menerobos genangan, payung rusak jadi perisai, nampan kopi aman.
  S13:(f,l,s)=>{ const x=kv(s,[[30.7,-0.98],[31.4,-0.05],[32.2,0.55],[34.2,1.08,'lin']]), z=kv(s,[[30.7,-6.0],[31.4,-5.9],[32.2,-6.35],[34.2,-8.05,'lin']]), j=JL(s,1.25,1);
    return adegan(s,[q(x,3),1.12,q(z,3)],[
      rig(s,{...DIMAS_BASAH,expr:'fokus',hr:'payungDimas',payungBalik:1,payungRusak:1,hl:'nampanKopi'},pz(s,[
        [30.7,{expr:'fokus',tL:[356,656,1,150,620],tR:[700,512,1,190,500],payungMiring:-34,ba:-8,bb:8,headTilt:-5,look:0.55,facing:0.35,jln:q(s*8),ljk:1,lat:0.7}],
        [32.5,{expr:'panikDimas',tL:[306,612,1,176,574],tR:[716,486,1,198,478],payungMiring:-34,ba:-11,bb:10,headTilt:-8,look:0.75,facing:0.48,jln:q(s*8),ljk:1.15,lat:0.8},0.34],
        [33.85,{expr:'nyengir',tL:[356,656,1,150,620],tR:[696,526,1,186,512],payungMiring:-32,ba:-6,bb:6,headTilt:-4,look:0.65,facing:0.4,jln:q(s*8),ljk:0.65,lat:0.55},0.35]]),[q(x,3),0.12,q(z,3)]),
      ...TX('BYUR! BYUR!', [q(x,3),2.24,q(z-0.15,3)], 0.36, '#ffffff', s-31.35, 0.72),
      ...TX('BYUR!', [q(x-0.28,3),2.18,q(z+0.4,3)], 0.4, '#ffffff', s-32.62, 0.66),
      ...kerumunan(s,30.2,'neduh'),
    ],LOK,{hujan:1,light:cahayaHujan([0.1,-7.1],1.6),ap:0.0009,shake:kick(s,32.52,0.008,0.35),keys:[
      [30.7,[-1.55,0.78,-3.15],[-0.8,1.05,-6.25],48,-3],[32.52,[-0.35,0.86,-3.7],[0.3,1.08,-7.0],48,2,'halus'],[34.2,[0.42,1.18,-4.15],[0.95,1.12,-8.1],47,1,'lin']]}); },

  // S14 34,20-36,90 kopi sampai, Wuuuh!
  S14:(f,l,s)=>adegan(s,[0.72,1.22,-8.35],[
    rig(s,{...DIMAS_BASAH,expr:s<36.12?'relief':'talk',open:s>36.12?q(0.55+0.35*abs(sin(s*11))):undefined,hr:'payungDimas',payungBalik:1,payungRusak:1,hl:'nampanKopi'},pz(s,[
      [34.2,{expr:'relief',tL:[356,656,1,150,620],tR:[696,526,1,186,512],payungMiring:-32,look:0.55,facing:0.35,ikut:0.65}],
      [35.05,{expr:'ramah',tL:[300,590,1,180,556],tR:[690,560,1,184,540],payungMiring:-20,look:0.65,facing:0.42,headTilt:-4,ikut:0.65},0.4],
      [36.16,{expr:'talk',tL:[286,438,1,184,472],tR:[724,420,1,198,452],payungMiring:-28,look:0,facing:0,headTilt:-8,ikut:0.85},0.24]]),[1.02,0.12,-8.05]),
    m({...RT,expr:'kagum',L:'down',R:'reach',R2:'hold',rk:P(s,35.0),facing:-0.45,look:-0.6,cr:anc(s,35.0),headTilt:kepala(s,35.06)},RT_P),
    m({...SARI,expr:'ramah',L:'down',R:'serve',facing:-0.35,look:-0.5,headTilt:kepala(s,35.1)},[2.04,0.12,-8.55]),
    ...TX('WUUUH!', [0.32,2.1,-8.05], 0.48, '#ffd23a', s-36.14, 0.76),
  ],LOK,{hujan:q(1-0.35*E(s,35.8,36.9)),light:cahayaHujan([0.65,-7.7],1.65),shake:kick(s,36.18,0.01,0.4),keys:[
    [34.2,[0.42,1.18,-4.15],[0.95,1.12,-8.1],47,1],[35.05,[-0.12,1.48,-4.35],[0.48,1.22,-8.35],47,-2,'snap'],[36.9,[-0.18,1.56,-4.65],[0.48,1.28,-8.35],47,-1,'lin']]}),

  // S15 36,90-38,70 satu gang tepuk tangan; semua orang + motor terlihat.
  S15:(f,l,s)=>adegan(s,[0.42,1.08,-8.45],[
    m({...DIMAS_BASAH,expr:'nyengir',L:'open',R:'up',hr:'payungDimas',payungBalik:1,payungRusak:1,cr:q(8*dip(s,37.05,6)),headTilt:kepala(s,37.1)},[1.02,0.12,-8.05]),
    ...kerumunan(s,36.95,'tepuk'),
  ],LOK,{hujan:0.55,light:cahayaHujan([0.45,-7.8],1.55),ap:0.0007,keys:[
    [36.9,[-0.18,1.56,-4.65],[0.48,1.28,-8.35],47,-1],[37.25,[0.34,2.46,-0.75],[0.57,1.02,-8.55],58,1,'snap'],[38.7,[0.4,2.56,-0.5],[0.57,1.02,-8.55],58,0,'lin']]}),

  // S16 38,70-41,30 Dimas resmi jadi payung manusia.
  S16:(f,l,s)=>adegan(s,[0.45,1.25,-8.25],[
    rig(s,{...DIMAS_BASAH,expr:'jumawa',hr:'payungDimas',payungBalik:q(1-E(s,39.3,39.82)),payungRusak:1},pz(s,[
      [38.7,{expr:'nyengir',tL:[340,560,1,154,536],tR:[690,552,1,184,532],payungMiring:-18,look:0,facing:0,ikut:0.8}],
      [39.75,{expr:'jumawa',tL:[286,438,1,184,472],tR:[724,420,1,198,452],payungMiring:0,ba:-4,bb:4,headTilt:-6,look:0,facing:0,ikut:0.9},0.42],
      [40.75,{expr:'ramah',tL:[318,500,1,164,510],tR:[706,492,1,190,500],payungMiring:-6,headTilt:-3,look:0,facing:0,ikut:0.9},0.45]]),[0.45,0.12,-7.55]),
    ...kerumunan(s,38.55,'tepuk'),
    ...TX('PAYUNG', [0.45,3.32,-7.5], 1.2, '#ffd23a', s-39.7, 1.25),
    ...TX('MANUSIA!', [0.45,2.76,-7.5], 1.2, '#ffd23a', s-39.78, 1.17),
  ],LOK,{hujan:0.38,light:cahayaHujan([0.45,-7.5],1.7),ap:0.0008,keys:[
    [38.7,[0.4,2.56,-0.5],[0.65,1.02,-8.55],56,0],[39.8,[0.0,2.42,-1.15],[0.45,1.2,-8.2],56,-2,'halus'],[41.3,[-0.08,2.28,-1.6],[0.45,1.26,-8.15],54,-1,'lin']]}),

  // S17 41,30-43,00 tatap kamera: tim neduh sampai reda?
  S17:(f,l,s)=>adegan(s,[0.45,1.32,-7.55],[
    dimasRig(s,{...DIMAS_BASAH,expr:'ramah',hr:'payungDimas',payungBalik:0,payungRusak:1},pz(s,[
      [41.3,{expr:'ramah',tL:[318,500,1,164,510],tR:[706,492,1,190,500],payungMiring:-6,look:0,facing:0,ikut:1}],
      [41.48,{expr:'talk',open:0.35,tL:[300,560,1,180,540],tR:[724,560,1,198,548],payungMiring:-12,look:0,facing:0,headTilt:-4,ikut:1},0.24],
      [42.55,{expr:'nyengir',tL:[330,620,1,154,584],tR:[700,620,1,186,590],payungMiring:-10,look:0,facing:0,headTilt:3,ikut:1},0.42]]),[0.45,0.12,-7.55]),
    ...kerumunan(s,41.0,'neduh'),
  ],LOK,{hujan:0.3,light:cahayaHujan([0.45,-7.2],1.6),keys:[
    [41.3,[-0.08,2.28,-1.6],[0.45,1.26,-8.15],54,-1],[41.62,[-0.3,1.44,-3.15],[0.55,1.26,-7.55],43,2,'snap'],[43.0,[-0.36,1.5,-3.45],[0.55,1.26,-7.55],43,1,'lin']]}),

  // S18 43,00-45,30 atau tim terobos sekalian basah? Semua terlihat, motor utuh.
  S18:(f,l,s)=>adegan(s,[0.42,1.12,-8.35],[
    dimasRig(s,{...DIMAS_BASAH,expr:'nyengir',hr:'payungDimas',payungBalik:0,payungRusak:1},pz(s,[
      [43.0,{expr:'nyengir',tL:[330,620,1,154,584],tR:[700,620,1,186,590],payungMiring:-10,look:0,facing:0,ikut:1}],
      [43.28,{expr:'talk',open:0.4,tL:[300,500,1,180,512],tR:[724,500,1,198,512],payungMiring:-16,look:0,facing:0,headTilt:-5,ikut:1},0.3],
      [44.55,{expr:'ramah',tL:[318,560,1,164,540],tR:[706,560,1,190,540],payungMiring:-8,look:0,facing:0,headTilt:2,ikut:1},0.5]]),[0.45,0.12,-7.55]),
    ...kerumunan(s,42.8,'tepuk'),
  ],LOK,{hujan:0.24,light:cahayaHujan([0.45,-7.6],1.65),ap:0.0007,keys:[
    [43.0,[-0.38,1.48,-3.9],[0.45,1.34,-7.55],43,1],[43.45,[0.34,2.46,-0.75],[0.57,1.02,-8.55],58,-1,'snap'],[45.3,[0.4,2.58,-0.45],[0.57,1.02,-8.55],58,0,'lin']]}),
};

const LAIN = {
  THUMB: () => adegan(0,[0.45,1.42,-7.65],[
    m({...DIMAS_BASAH,expr:'nyengir',L:'open',R:'up',hr:'payungDimas',payungBalik:0,payungRusak:1,hl:'nampanKopi',na:1,blink:0},[0.45,0.12,-7.55]),
    ...kerumunan(0,-1,'tepuk'),
  ],LOK,{hujan:0.35,light:cahayaHujan([0.45,-7.5],1.7),ap:0.0008,hand:0,camP:[0.02,1.72,-2.65],fov:48,roll:-2}),
  DIMAS: potret({...DIMAS_SIAP,expr:'jumawa',L:'down',R:'hold'},[0.45,0.12,-7.2],{world:{p:LOK,hujan:0.25,pusat:[0.45,0,-7.2],malam:0.45}}),
  DIMAS_BASAH: potret({...DIMAS_BASAH,expr:'nyengir',L:'open',R:'up',hr:'payungDimas',payungBalik:0,payungRusak:1,hl:'nampanKopi'},[0.45,0.12,-7.2],{world:{p:LOK,hujan:0.45,pusat:[0.45,0,-7.2],malam:0.55}}),
  SARI: potret({...SARI,expr:'ramah',L:'hold',hl:'bukuUtang',R:'serve'},[1.72,0.12,-8.72],{world:{p:LOK,hujan:0.35,pusat:[1.2,0,-8.4],malam:0.55}}),
  RT: potret({...RT,expr:'nyengir',L:'hip',R:'up'},[0.18,0.12,-8.85],{world:{p:LOK,hujan:0.35,pusat:[0.4,0,-8.4],malam:0.55}}),
  OJEK: potret({...OJEK,expr:'bingung',L:'down',R:'point'},[-0.52,0.12,-8.65],{world:{p:LOK,hujan:0.55,pusat:[-0.5,0,-8],malam:0.55}}),
  WARGA1: potret({...WARGA[0],expr:'ramah',L:'down',R:'up'},[0.45,0.12,-7.2],{world:{p:LOK,hujan:0.3,pusat:[0.45,0,-7.2],malam:0.5}}),
  WARGA2: potret({...WARGA[1],expr:'kepo',L:'hip',R:'down'},[0.45,0.12,-7.2],{world:{p:LOK,hujan:0.3,pusat:[0.45,0,-7.2],malam:0.5}}),
  WARGA3: potret({...WARGA[2],expr:'nyengir',L:'down',R:'up'},[0.45,0.12,-7.2],{world:{p:LOK,hujan:0.3,pusat:[0.45,0,-7.2],malam:0.5}}),
  WARGA4: potret({...WARGA[3],expr:'ramah',L:'cross',R:'cross'},[0.45,0.12,-7.2],{world:{p:LOK,hujan:0.3,pusat:[0.45,0,-7.2],malam:0.5}}),
  WARGA5: potret({...WARGA[4],expr:'santai',L:'down',R:'hold',hr:'kopi'},[0.45,0.12,-7.2],{world:{p:LOK,hujan:0.3,pusat:[0.45,0,-7.2],malam:0.5}}),
  WARGA6: potret({...WARGA[5],expr:'ramah',L:'down',R:'up'},[0.45,0.12,-7.2],{world:{p:LOK,hujan:0.3,pusat:[0.45,0,-7.2],malam:0.5}}),
  DIMAS_BELAKANG: potret(Bk({...DIMAS,expr:'sad'}),[0.45,0.12,-7.2],{world:{p:LOK,hujan:0.3,pusat:[0.45,0,-7.2],malam:0.5}}),
};
export const { SHOTS, shotAt, camAt, dofAt, lightFor, actorsAt, worldAt } = film({ TOTAL, ST, TR, N, cahaya:MENDUNG, lain:LAIN });
