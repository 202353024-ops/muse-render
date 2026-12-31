// world.js: jalan kota hujan malam + coupe sport silver strip biru generik original.
import * as THREE from './lib/three.module.js';
import { alat, muatTekstur } from './world-tools.js';
import { jalan, kota, kendaraan, perabotJalan, latarDepan } from './world-sets.js';
export { muatTekstur };
export function bangun(scene) {
  const A = alat(scene);
  jalan(A); kota(A); kendaraan(A); perabotJalan(A); latarDepan(A);
  mobilSport(A); lampuJalan(A); interior(A); kotaPadat(A); hujan(A);
  return A.selesai();
}
function teksturNoise(benih=1, skala=6) {
  const n=256, c=document.createElement('canvas'); c.width=c.height=n; const g=c.getContext('2d'), img=g.createImageData(n,n);
  const acak=(x,y)=>{ const v=Math.sin((x*127.1+y*311.7+benih*74.7))*43758.5453; return v-Math.floor(v); };
  const halus=(x,y,f)=>{ const xi=Math.floor(x*f/n), yi=Math.floor(y*f/n), xf=(x*f/n)-xi, yf=(y*f/n)-yi, u=xf*xf*(3-2*xf), v=yf*yf*(3-2*yf);
    return acak(xi%f,yi%f)*(1-u)*(1-v)+acak((xi+1)%f,yi%f)*u*(1-v)+acak(xi%f,(yi+1)%f)*(1-u)*v+acak((xi+1)%f,(yi+1)%f)*u*v; };
  for(let y=0;y<n;y++) for(let x=0;x<n;x++){ const v=.52*halus(x,y,skala)+.30*halus(x,y,skala*2)+.18*halus(x,y,skala*4), b=Math.max(0,Math.min(255,Math.round(v*255))), i=(y*n+x)*4; img.data[i]=img.data[i+1]=img.data[i+2]=b; img.data[i+3]=255; }
  g.putImageData(img,0,0); const t=new THREE.CanvasTexture(c); t.wrapS=t.wrapT=THREE.RepeatWrapping; t.repeat.set(22,22); t.anisotropy=8; return t;
}
function mobilSport(A) {
  const { THREE, PI, S, cat, krom, G, add, bx, cy, sp, tor, prof, gab, pl, pr, plat, tiap } = A;
  const g = pr('mobilSport'), noiseCat = teksturNoise(3, 9), noiseKasar = teksturNoise(11, 18);
  const catFisik=(warna,metal=.62)=>new THREE.MeshPhysicalMaterial({color:warna,metalness:metal,roughness:.39,clearcoat:.62,clearcoatRoughness:.20,bumpMap:noiseCat,bumpScale:.00012,envMapIntensity:1.22});
  const silver = catFisik('#c7d2df'), biru = catFisik('#0d3d9e',.48), gelap = new THREE.MeshPhysicalMaterial({color:'#0d1018',metalness:.45,roughness:.42,clearcoat:.65,clearcoatRoughness:.18,bumpMap:noiseKasar,bumpScale:.010,roughnessMap:noiseKasar,envMapIntensity:1.45});
  // Coupe sport silver generik: bodykit rendah, strip biru, sayap belakang besar. Tanpa merek/logo/sponsor.
  // Proporsi overhang seperti referensi close-up: bodi depan sesudah lengkung ban depan dan
  // bodi belakang sebelum lengkung ban belakang sama-sama pendek, rapi, dan menyatu; lengkung
  // roda r 0,375 mengelilingi ban r 0,33 sehingga celah ban merata ±0,045 dan tidak menyentuh.
  add(prof([[-2.54,.18],[-2.10,.30],[-1.55,.34,.375,PI,0],[-.95,.30],[.95,.30],[1.55,.34,.375,PI,0],[2.32,.30],[2.58,.25],[2.60,.45],[2.42,.60],[1.90,.68],[.80,.72],[-.60,.74],[-1.80,.76],[-2.38,.72],[-2.58,.54],[-2.58,.30]], 2.00, .035, [], 2, .30), silver, 0,0,0,g);
  { const hood=add(sp(.8,64),silver,0,.67,1.55,g); hood.scale.set(.92,.10,1.35); }
  // Bumper depan/belakang membungkus ujung bodi dan menyambung ke lengkung roda, bukan slab lepas.
  add(prof([[1.94,.15],[2.56,.15],[2.62,.30],[2.57,.52],[2.34,.62],[1.98,.60]], 1.96, .07, [], 2, .22), silver, 0,0,0,g);
  add(prof([[-1.94,.15],[-2.56,.15],[-2.62,.32],[-2.57,.56],[-2.34,.68],[-1.98,.64]], 1.96, .07, [], 2, .22), silver, 0,0,0,g);
  // strip biru kap + atap + bumper depan
  for (const sx of [-1,1]) {
    add(bx(.40,.014,1.90,5,.005), biru, sx*.36,.752,1.55,g,[.045,0,0]);
    add(bx(.32,.012,1.10,5,.005), biru, sx*.34,1.138,-.28,g,[-.02,0,0]);
    add(bx(.34,.012,.85,5,.005), biru, sx*.35,.782,-1.95,g,[-.03,0,0]); // strip bagasi menerus
    add(bx(.34,.26,.030,5,.012), biru, sx*.35,.38,2.60,g,[.08,0,0]);
    // Side skirt seperti foto close-up: panel bodykit rendah yang muka luarnya rata
    // dengan muka pintu (bukan tenggelam di belakangnya), tepi atasnya jadi sill
    // pintu, dan kedua ujungnya melengkung naik mengikuti lengkungan bodi roda sampai
    // menyatu ke fender — tidak terpotong tegak, tidak lancip, tidak berongga, dan
    // tetap tidak menyentuh ban (celah lengkung roda ±0,045 tetap kosong).
    add(prof([[-1.238,.060],[1.238,.060],[1.230,.140],[1.202,.230],[1.174,.300],[1.158,.332],[-1.158,.332],[-1.174,.300],[-1.202,.230],[-1.230,.140]], .140, .004, [], 2, .008), silver, sx*.978,0,0,g);
    // bibir bawah biru mengikuti ujung lengkung skirt, bukan band lurus terpisah
    add(prof([[-1.234,.092],[1.234,.092],[1.238,.060],[-1.238,.060]], .010, .004, [], 2, .008), biru, sx*1.050,0,0,g);
    // Strip diagonal biru rapat dicetak rata di muka skirt seperti foto: banyak garis
    // tipis miring menerus dari sill ke bibir bawah, bukan balok melayang.
    for (let i=0;i<8;i++){ const z=-1.08+i*.275; add(prof([[z,.070],[z+.030,.070],[z+.175,.322],[z+.145,.322]], .008, .002, [], 2, .004), biru, sx*1.050,0,0,g); }
    for (let i=0;i<5;i++){ const z=-1.08+i*.27; add(prof([[z,.35],[z+.055,.35],[z+.30,.59],[z+.245,.59]], .008, .003, [], 2, .006), biru, sx*1.040,0,0,g); }
    // garis karakter + celah pintu halus agar sisi bodi tidak slab datar kosong
    add(prof([[-1.08,.585],[1.08,.608],[1.08,.616],[-1.08,.593]], .006, .002, [], 2, .004), S('', '#5a6270', .4, {m:.5}), sx*1.038,0,0,g);
    for (const dz of [.58,-.82]) add(prof([[dz,.40],[dz+.010,.40],[dz+.010,.68],[dz,.68]], .006, .002, [], 2, .004), S('', '#4a515e', .45, {m:.4}), sx*1.038,0,0,g);
    
    
  }
  // Pahat sisi bodi: haunch fender, cekungan pintu, bahu dan bayangan rocker
  // supaya profil tidak terbaca slab datar dari kamera samping.
  const silverGelap = catFisik('#aeb8c6', .58), silverTerang = catFisik('#eef3f8', .66);
  for (const sx of [-1,1]) {
    for (const z of [1.55,-1.55]) { const h=add(sp(.62,72),silver,sx*.925,.57,z,g); h.scale.set(.075,.24,.72); }
    const door=add(prof([[-.92,.36],[.72,.36],[.88,.48],[.82,.68],[-.72,.70],[-.96,.56]],.014,.004,[],2,.012),S('','#ccd8e4',.44,{m:.30,env:.42}),sx*1.008,0,0,g);
    const shoulder=add(prof([[-1.72,.675],[1.72,.700],[1.72,.712],[-1.72,.687]],.008,.003,[],2,.004),S('','#d7dee8',.55,{m:.15,env:.25}),sx*1.028,0,0,g);
    const crease=add(prof([[-1.18,.455],[1.02,.500],[1.02,.515],[-1.18,.470]],.010,.003,[],2,.004),S('','#8b97a8',.60,{m:.1,env:.2}),sx*1.034,0,0,g);
    const rockerShade=add(prof([[-1.16,.105],[1.16,.105],[1.16,.145],[-1.16,.145]],.010,.003,[],2,.004),S('','#34445e',.60,{m:.1,env:.2}),sx*1.056,0,0,g);
    // pahat tambahan: cekungan pintu gelap, sapuan biru besar, kilau kaca diagonal, bibir lengkung roda
    add(prof([[-.78,.40],[.58,.40],[.72,.52],[.62,.66],[-.62,.68],[-.84,.54]],.012,.003,[],2,.010),S('','#c3d0de',.36,{m:.35,env:.8}),sx*1.020,0,0,g);
    add(prof([[-1.14,.40],[-.34,.40],[.34,.60],[.22,.60],[-.52,.46],[-1.14,.46]],.010,.003,[],2,.006),biru,sx*1.036,0,0,g);
    add(prof([[.62,.78],[.30,1.00],[.18,1.00],[.44,.78]],.010,.002,[],2,.004),S('','#bfe2ff',.12,{m:.4,env:2.2}),sx*.724,0,0,g);
    for(const z of [1.55,-1.55]){ const arc=add(tor(.385,.020,PI,64),S('','#aeb9c6',.52,{m:.25,env:.35}),sx*1.030,.34,z,g,[0,PI/2,0]); arc.rotation.z=0; }
    // kaca samping terpisah + pilar dan trim krom: kabin tidak lagi satu blok kaca
    add(prof([[.78,.76],[.34,1.015],[-.10,1.035],[-.18,.76]],.018,.008,[],2,.012),gelap,sx*.705,0,0,g);
    add(prof([[-.30,.76],[-.24,1.03],[-.78,1.01],[-1.28,.78]],.018,.008,[],2,.012),gelap,sx*.705,0,0,g);
    add(prof([[.84,.745],[-1.34,.745],[-1.34,.772],[.84,.772]],.012,.004,[],2,.004),krom,sx*.718,0,0,g);
    add(bx(.035,.30,.055,5,.012),silver,sx*.715,.90,-.20,g,[0,0,sx*.03]);
    // ventilasi kap dan celah panel depan memberi skala/perincian permukaan
    for(let i=0;i<4;i++) add(bx(.20,.012,.035,5,.006),gelap,sx*.58,.742,1.12+i*.13,g,[.05,0,sx*.08]);
  }
  // kabin kaca, atap silver
  add(prof([[1.05,.70],[.45,1.04],[.02,1.10],[-.78,1.08],[-1.55,.78],[-1.78,.72]], 1.34, .20, [], 2, .32), new THREE.MeshPhysicalMaterial({color:'#0b1728',metalness:.15,roughness:.045,clearcoat:1,clearcoatRoughness:.03,transparent:true,opacity:.94,thickness:.08,attenuationColor:new THREE.Color('#245a86'),attenuationDistance:.7,envMapIntensity:2.6}), 0,0,0,g);
  add(prof([[.38,1.05],[.0,1.125],[-.72,1.105],[-1.08,.92],[-.72,1.08],[.02,1.09]], 1.16, .07, [], 2, .14), silver, 0,0,0,g);
  // hidung rendah: intercooler lebar, splitter, intake
  add(bx(1.05,.20,.07,5,.03), S('', '#39414d', .35, {m:.7}), 0,.34,2.58,g,[.08,0,0]); for(let i=0;i<5;i++) add(bx(.96,.014,.018,5,.005),S('','#98a5b5',.28,{m:.85,env:1.2}),0,.275+i*.035,2.625,g,[.08,0,0]); for(let i=0;i<9;i++) add(bx(.014,.17,.016,5,.004),S('','#202833',.4,{m:.6}),-.44+i*.11,.34,2.628,g,[.08,0,0]);
  add(bx(1.96,.075,.28,5,.03), silver, 0,.155,2.44,g); // lip bumper depan menyatu skirt
  for (const sx of [-1,1]) for (let i=0;i<3;i++) add(bx(.085,.020,.30,5,.006), biru, sx*(.72+i*.13),.198,2.52,g,[0,sx*-.35,0]);
  add(bx(1.72,.16,.08,5,.03), gelap, 0,.27,-2.56,g);
  add(bx(1.94,.07,.24,5,.03), silver, 0,.155,-2.46,g); // lip bumper belakang
  // sayap belakang besar silver, endplate biru
  for (const sx of [-1,1]) {
    add(bx(.11,.50,.16,5,.025), gelap, sx*.58,1.03,-2.38,g,[.18,0,0]);
    add(bx(.045,.30,.52,5,.02), biru, sx*1.08,1.30,-2.42,g,[-.08,0,0]);
  }
  add(bx(2.18,.055,.46,5,.025), silver, 0,1.32,-2.42,g,[-.08,0,0]);
  add(bx(2.18,.02,.10,5,.01), biru, 0,1.355,-2.58,g,[-.08,0,0]);
  const lampu = new THREE.MeshPhysicalMaterial({ color:'#fff8e8', emissive:'#dff2ff', emissiveIntensity:.38, roughness:.06, clearcoat:1, transparent:true, opacity:.92, thickness:.12, attenuationColor:new THREE.Color('#bfe6ff'), attenuationDistance:.35 });
  const rem = new THREE.MeshPhysicalMaterial({ color:'#ff2438', emissive:'#ff1028', emissiveIntensity:1.6, roughness:.1, clearcoat:1, transparent:true, opacity:.94, thickness:.16, attenuationColor:new THREE.Color('#ff3048'), attenuationDistance:.22 });
  for (const sx of [-1,1]) {
    add(bx(.50,.115,.05,5,.035), gelap, sx*.63,.595,2.565,g,[0,sx*-.22,0]); const h=add(bx(.40,.062,.04,5,.025), lampu, sx*.63,.595,2.595,g,[0,sx*-.22,0]); h.castShadow=false;
    for (const dx of [-.13,.13]) add(cy(.045,.045,.03,32), lampu, sx*.63+dx,.595,2.615,g,[PI/2,0,0]);
    add(bx(.16,.05,.04,5,.015), S('', '#ff9a2a', .3, {em:'#8a4a00',ei:.7}), sx*.82,.44,2.60,g,[0,sx*-.18,0]);
    add(bx(.40,.12,.06,5,.04), gelap, sx*.74,.34,2.54,g,[0,sx*-.18,0]);
    add(bx(.24,.032,.045,5,.012), gelap, sx*.95,.79,.62,g,[0,0,sx*.30]); { const mir=add(sp(.12,48), silver, sx*1.04,.85,.62,g,[0,sx*-.15,0]); mir.scale.set(.50,.30,1.0); const kaca=add(sp(.105,40), gelap, sx*1.065,.85,.62,g,[0,sx*-.15,0]); kaca.scale.set(.16,.22,.74); }
    add(bx(.025,.030,.20,5,.012), gelap, sx*1.042,.65,-.48,g); // gagang pintu
    add(cy(.055,.055,.012,40),silverGelap,sx*1.040,.62,-1.92,g,[0,0,PI/2]); add(bx(.012,.035,.11,5,.01),S('','#ff9a2a',.3,{em:'#8a4a00',ei:.55}),sx*1.045,.56,1.02,g);
    for (const z of [1.55,-1.55]) {
      add(cy(.366,.366,.12,64), gelap, sx*.925,.34,z,g,[0,0,PI/2]); // rumah roda gelap rata bodi, tanpa celah tembus di atas ban
    }
    for (const z of [1.55,-1.55]) {
      const r=G(sx*.94,.34,z,g); r.rotation.y=sx>0?PI/2:-PI/2;
      // Skala prosedural mobil sport: diameter ban ±0,66 m, pusat roda 0,34 m, lengkung ±0,75 m.
      add(tor(.258,.072,2*PI,96), new THREE.MeshStandardMaterial({color:'#08090d',roughness:.92,bumpMap:noiseKasar,bumpScale:.020,roughnessMap:noiseKasar}), 0,0,0,r);
      for(let i=0;i<36;i++){ const a=i/36*2*PI; add(bx(.024,.011,.120,1,.003), gelap, Math.cos(a)*.322,Math.sin(a)*.322,0,r,[0,0,a+PI/2]); } // tapak ban rata dinding ban
      add(tor(.218,.022,2*PI,72), S('', '#e2e8f0', .18, {m:.95,env:1.5}), 0,0,.070,r);
      add(cy(.170,.170,.035,56), S('', '#596273', .28, {m:.85,env:1.5}), 0,0,.025,r,[PI/2,0,0]);
      add(cy(.120,.120,.045,48), S('', '#767e8a', .25, {m:.9}), 0,0,.04,r,[PI/2,0,0]);
      add(bx(.066,.175,.060,5,.02), S('', '#e8aa16', .30, {em:'#7a5200',ei:.38}), -.128,0,.056,r,[0,0,.22]);
      for(let i=0;i<5;i++){ const a=i*1.257+.35; add(bx(.052,.27,.070,5,.02), S('', '#303642', .28, {m:.72,env:1.25}), Math.cos(a)*.098,Math.sin(a)*.098,.070,r,[0,0,a+PI/2]); }
      add(cy(.026,.026,.11,24), S('', '#9aa3ae', .25, {m:.9}), 0,0,.082,r,[PI/2,0,0]);
      add(cy(.048,.048,.10,28), S('', '#171a20', .3, {m:.7}), 0,0,.080,r,[PI/2,0,0]);
    }
    for (const dx of [.50,.72]) add(cy(.042,.047,.16,24), krom, sx*dx,.235,-2.60,g,[PI/2,0,0]);
  }
  add(bx(1.70,.20,.04,5,.03), gelap, 0,.64,-2.585,g); for (const sx of [-1,1]) for (const [dx,r] of [[.46,.078],[.72,.062]]) add(cy(r,r,.04,48), rem, sx*dx,.64,-2.61,g,[PI/2,0,0]); // empat lampu belakang bulat seperti foto
  const pp=plat('N 2347 DA'); add(pl(.52,.15),pp,0,.42,2.59,g); add(pl(.52,.15),pp,0,.46,-2.59,g,[0,PI,0]);
  const bayangKontak=add(pl(2.35,5.55),new THREE.MeshBasicMaterial({color:'#02040a',transparent:true,opacity:.34,depthWrite:false}),0,.012,0,g,[-PI/2,0,0]); bayangKontak.castShadow=false; bayangKontak.receiveShadow=false; bayangKontak.renderOrder=1; bayangKontak.userData.ndSkip=true;
  gab(g);
  tiap(s=>{ const on=(s.lampu||[]).includes('mobilSport'); lampu.emissiveIntensity=on?.40:.16; rem.emissiveIntensity=on?1.05:.60; });
}
function kotaPadat(A) {
  const {THREE,PI,S,G,add,bx,cy,sp,tor,gab,pl,papan,rnd}=A, g=G();
  const jendelaHangat=new THREE.MeshStandardMaterial({color:'#3a2a18',emissive:'#ffb45e',emissiveIntensity:1.9,roughness:.35});
  const jendelaDingin=new THREE.MeshStandardMaterial({color:'#16283c',emissive:'#8fd8ff',emissiveIntensity:1.15,roughness:.25});
  // skyline padat dua sisi jalan, jauh di belakang toko agar shot referensi tidak berubah
  for(let i=0;i<34;i++){
    const kiri=i%2===0, x=kiri?-15.5-rnd(i,1)*7:7.5+rnd(i,2)*8, z=6-i*2.35-rnd(i,3)*1.4, w=2.6+rnd(i,4)*3.2, h=7+rnd(i,5)*19;
    add(bx(w,h,3.6,2.4),S(i%3?'plester':'beton',['#26314d','#332b4a','#24384a','#3a3040'][i%4],.94,{ns:1.15}),x,h/2,z,g);
    for(let f=0;f<Math.floor(h/1.35);f++) for(let c=0;c<3;c++) if(rnd(i*31+f*7+c,6)>.42)
      add(pl(.34,.46),(i+f+c)%4?jendelaHangat:jendelaDingin,x-w/2+.55+c*(w-1.1)/2,1.1+f*1.32,z+(kiri?1.82:-1.82),g,[0,kiri?0:PI,0]).castShadow=false;
  }
  // papan neon original berlapis + lampu jalan jauh (emissive untuk bloom mesin)
  const neon=[['KOPI 24 JAM','#101b33','#54d8ff',-12.8,4.6,-17],['HOTEL SENJA','#24102a','#ff5f9e',4.9,5.2,-21],['RAMEN MALAM','#2a1208','#ffb45e',-12.6,3.8,-27],['KARAOKE','#0d2430','#7dffce',5.1,4.4,-31],['TOKO BUKU','#1c1838','#c9a7ff',-12.9,5.0,-38]];
  for(const [t,bg,fg,x,y,z] of neon) add(pl(2.5,.72),papan(t,768,220,bg,fg,104,{tepi:fg}),x,y,z,g,[0,x<0?.22:-.22,0]).castShadow=false;
  for(let i=0;i<9;i++){ const x=i%2?-10.75:-2.65,z=-13-i*6.5; add(cy(.035,.05,4.8,32),S('','#1c2230',.45,{m:.65}),x,2.4,z,g);
    const b=add(sp(.11,32),new THREE.MeshPhysicalMaterial({color:'#fff3cf',emissive:'#ffd98a',emissiveIntensity:3.6,roughness:.12,thickness:.18,attenuationColor:new THREE.Color('#ffcf87'),attenuationDistance:.3}),x+(i%2?.55:-.55),4.85,z,g); b.castShadow=false; }
  // properti trotoar bertekstur: bollard, peti, tong, bangku, genangan ekstra
  for(let i=0;i<14;i++){ const x=-2.72,z=-9-i*3.1; add(cy(.075,.09,.62,32),S('beton','#3c4658',.55,{m:.35}),x,.43,z,g); add(cy(.078,.078,.07,32),S('',i%2?'#54d8ff':'#ffb45e',.3,{em:i%2?'#1c7ea8':'#a86a1c',ei:1.4}),x,.68,z,g); }
  for(let i=0;i<18;i++){ const x=i%2?-11.15:-2.45,z=-12-i*2.7; add(bx(.52,.42,.52,1.5,.025),S(i%3?'kayu':'seng',['#7a5a3c','#52616e','#6e4a52'][i%3],.82,{ns:1.1}),x,.33,z,g,[0,rnd(i,8)*.5,0]); }
  const genang=new THREE.MeshPhysicalMaterial({color:'#0a1626',metalness:.15,roughness:.045,clearcoat:1,clearcoatRoughness:.04,transparent:true,opacity:.46,envMapIntensity:1.55});
  for(let i=0;i<16;i++){ const q=add(pl(1.1+rnd(i,9)*2.2,.55+rnd(i,10)*1.1),genang,-8.8+rnd(i,11)*4.4,.018,-8-i*3.4,g,[-PI/2,0,rnd(i,12)*PI]); q.castShadow=false; q.userData.ndSkip=true; }
  // detail aspal basah: tutup drainase, marka aus, riak genangan, pantulan lampu terputus
  const marka=new THREE.MeshBasicMaterial({color:'#d8e2ea',transparent:true,opacity:.20,depthWrite:false});
  for(let i=0;i<18;i++){const q=add(pl(.13,1.15),marka,-6.7,.024,-7-i*2.6,g,[-PI/2,0,0]);q.castShadow=false;q.userData.ndSkip=true;q.renderOrder=2;}
  for(let i=0;i<7;i++){const q=add(cy(.30,.30,.012,48),S('beton','#222a36',.48,{m:.45}),-8.9+(i%2)*4.2,.018,-9-i*5.2,g);q.castShadow=false;for(let r=0;r<3;r++){const ring=add(tor(.12+r*.11,.006,2*PI,64),new THREE.MeshBasicMaterial({color:'#bfe2ff',transparent:true,opacity:.20-r*.045,depthWrite:false}),-8.9+(i%2)*4.2,.032,-9-i*5.2,g,[-PI/2,0,0]);ring.scale.y=.42;ring.castShadow=false;ring.userData.ndSkip=true;}}
  // bokeh depan + garis refleksi neon di aspal basah (kedalaman sinematik)
  for(let i=0;i<18;i++){const b=add(sp(.022+rnd(i,21)*.065,24),new THREE.MeshBasicMaterial({color:['#ffd98a','#8fd8ff','#ff8fb8'][i%3],transparent:true,opacity:.012+rnd(i,22)*.022,depthWrite:false}),-11+rnd(i,23)*8,.5+rnd(i,24)*4.6,-7-rnd(i,25)*22,g);b.castShadow=false;b.userData.ndSkip=true;b.renderOrder=6;}
  for(let i=0;i<14;i++){const r=add(pl(.030+rnd(i,26)*.05,.6+rnd(i,27)*1.8),new THREE.MeshBasicMaterial({color:['#54d8ff','#ffb45e','#ff5f9e','#dfefff'][i%4],transparent:true,opacity:.010+rnd(i,28)*.018,depthWrite:false}),-9.4+rnd(i,29)*5.4,.026,-6.5-i*1.15,g,[-PI/2,0,(rnd(i,30)-.5)*.16]);r.castShadow=false;r.userData.ndSkip=true;r.renderOrder=3;}
  gab(g);
}
function lampuJalan(A){
  const {THREE,PI,S,add,bx,cy,sp,gab,pl,papan,pr}=A, g=pr('lampuSenja');
  add(cy(.045,.07,5.6,64),S('',' #20242e'.trim(),.45,{m:.6}),0,2.8,0,g);
  add(cy(.035,.035,1.5,48),S('','#20242e',.45,{m:.6}),.68,5.55,0,g,[0,0,PI/2.25]);
  const bulb=add(sp(.14,28),new THREE.MeshStandardMaterial({color:'#fff3cf',emissive:'#ffd98a',emissiveIntensity:3.4,roughness:.1}),1.32,5.82,0,g); bulb.castShadow=false;
  const cone=new THREE.Mesh(new THREE.ConeGeometry(1.18,5.4,96,1,true),new THREE.MeshBasicMaterial({color:'#ffdf9e',transparent:true,opacity:.007,depthWrite:false,side:THREE.DoubleSide}));
  cone.position.set(1.32,3.05,0); cone.userData.ndSkip=true; cone.renderOrder=5; g.add(cone);
  add(pl(1.45,.36),papan('SENJA',640,160,'#1a1028','#ff7aa8',92),-.75,3.15,-.4,g);
  gab(g);
}
function interior(A){
  const {THREE,PI,S,add,bx,cy,sp,tor,gab,pl,papan,pr,kursi}=A,g=pr('interiorMobil'),gelap=S('','#10131d',.55,{env:.7});
  add(bx(3.4,2.5,.18,2,.06),S('','#172b45',.50,{env:.55}),0,1.25,-1.15,g); for(let i=0;i<9;i++){const bw=.28+(i%3)*.12,bh=.34+((i*37)%10)/16;add(bx(bw,bh,.05,2,.01),S('','#0f1f33',.68),-1.45+i*.36,.28+bh/2,-1.03,g); for(let w=0;w<7;w++){const win=add(pl(.035,.05),new THREE.MeshBasicMaterial({color:w%3?'#ffd98a':'#9fdcff',transparent:true,opacity:.55}),-1.45+i*.36-bw/3+(w%3)*bw/3,.42+Math.floor(w/3)*.24,-1.0,g);win.castShadow=false;win.userData.ndSkip=true;}} {const moon=add(sp(.13,40),new THREE.MeshStandardMaterial({color:'#fff3cf',emissive:'#ffd98a',emissiveIntensity:1.5,roughness:.2}),.95,1.72,-1.02,g);moon.castShadow=false;} add(bx(3.45,.85,1.85,2,.08),S('','#162234',.62,{env:.6}),0,-.18,-.28,g); // lantai/konsol menutup jalan di bawah dashboard
  for(let i=0;i<110;i++){const d=add(sp(.004+(i%5)*.002,16),new THREE.MeshPhysicalMaterial({color:'#bfe2ff',roughness:.05,transparent:true,opacity:.16,envMapIntensity:1.2}),-1.55+(i*47%31)/10,.35+(i*61%19)/10,-1.04,g);d.scale.y=1.7;d.castShadow=false;}
  for(let i=0;i<42;i++){const w=add(sp(.006+(i%4)*.004,20),new THREE.MeshStandardMaterial({color:i%3?'#ffd98a':'#9fdcff',emissive:i%3?'#c98a32':'#3d8fc9',emissiveIntensity:1.15,transparent:true,opacity:.45}),-1.55+(i*37%31)/10,.45+(i*53%19)/10,-1.02,g);w.castShadow=false;}
  add(bx(3.2,.50,.75,2,.12),S('','#1e3047',.58,{env:.55}),0,.42,-.45,g,[-.12,0,0]); add(bx(3.05,.09,.62,5,.035),S('','#2b405a',.52,{env:.60}),0,.665,-.52,g,[-.12,0,0]); for(const sx of [-1,1]){add(bx(.16,1.7,.9,5,.06),S('','#101a29',.62,{env:.45}),sx*1.62,.95,-.35,g,[0,sx*-.10,sx*.05]); add(bx(.55,.07,.5,5,.02),S('','#263a52',.5,{env:.5}),sx*1.42,.48,-.30,g,[0,sx*-.10,0]);} add(bx(3.3,.14,.8,5,.05),S('','#0d1624',.65,{env:.4}),0,2.08,-.55,g); for(const sx of [-1,1]){add(bx(.92,.20,.035,5,.025),S('','#182638',.55,{env:.7}),sx*.98,.34,-.34,g,[-.12,0,0]); for(let i=0;i<7;i++) add(bx(.035,.012,.012,5,.004),S('','#7d93ad',.4),sx*.98-.36+i*.12,.455,-.315,g,[-.12,0,0]);} // dashboard berlapis, bukan slab biru
  add(bx(2.7,.035,.035,2,.01),S('','#54d8ff',.2,{em:'#1c7ea8',ei:1.6}),0,.56,-.68,g);
  for(let i=0;i<5;i++) add(cy(.035,.035,.025,24),S('',i?'#26344a':'#ff5f9e',.25,{em:i?'#12365e':'#8a2447',ei:1.2}),-.55+i*.24,.48,-.66,g,[PI/2,0,0]);
  add(bx(.72,.25,.06,2,.03),S('','#050914',.25,{em:'#12365e',ei:.55}),.18,.66,-.72,g,[-.1,0,0]);
  add(pl(.64,.20),papan('23.47',420,130,'#0a1a30','#d8f2ff',88),.18,.84,-.68,g);
  add(bx(.92,.24,.07,2,.04),gelap,0,1.82,-.82,g); // spion
  add(bx(.74,.145,.03,2,.03),S('','#263650',.08,{m:.3,env:1.5}),0,1.82,-.77,g);
    kursi(-.82,-.08,.25,g); kursi(.82,-.08,.25,g);
  add(tor(.30,.035,2*PI,48),gelap,-.62,.72,-.18,g,[-.35,0,0]);
  // detail interior: pilar A, bingkai kaca, ventilasi, konsol, setir berpalang, sandaran kepala
  for(const sx of [-1,1]){ add(bx(.13,1.55,.16,5,.035),gelap,sx*1.48,1.18,-.92,g,[0,0,sx*-.16]); add(bx(.42,.16,.55,5,.05),S('','#151b28',.62,{env:.65}),sx*.82,1.18,.30,g,[-.08,0,0]); add(bx(.10,.34,.10,5,.025),gelap,sx*.82,.92,.28,g); add(bx(.52,.035,.035,5,.01),S('','#26344a',.3,{em:'#12365e',ei:.65}),sx*1.18,.52,-.35,g,[0,sx*.25,0]); }
  add(bx(3.15,.16,.20,5,.05),gelap,0,2.02,-.92,g); add(bx(3.05,.10,.55,5,.04),S('','#111827',.48,{env:.85}),0,.61,-.55,g,[-.10,0,0]);
  for(const x of [-1.08,-.72,.78,1.12]) for(let i=0;i<3;i++) add(bx(.24,.018,.025,5,.006),S('','#05080f',.5),x,.55+i*.045,-.70,g,[-.1,0,0]);
  add(bx(.54,.34,.10,5,.035),S('','#0a101d',.28,{em:'#102c4c',ei:.55}),.12,.48,-.48,g,[-.22,0,0]);
  for(let i=0;i<4;i++) add(cy(.026,.026,.025,24),S('',i?'#26344a':'#ff5f9e',.25,{em:i?'#12365e':'#8a2447',ei:.9}),-.08+i*.13,.34,-.40,g,[PI/2-.22,0,0]);
  add(cy(.035,.045,.34,24),gelap,-.62,.66,-.34,g,[PI/2-.35,0,0]);
  for(const a of [0,2.25,-2.25]) add(bx(.045,.27,.035,5,.012),gelap,-.62+Math.sin(a)*.13,.72+Math.cos(a)*.13,-.17,g,[-.35,0,-a]);
  add(cy(.075,.075,.045,32),S('','#1b2434',.35,{env:1}),-.62,.72,-.16,g,[PI/2-.35,0,0]);
  for(const sx of [-1,1]){ add(bx(.78,.72,.18,5,.09),S('','#1c2b40',.58,{env:.7}),sx*.82,-.02,.42,g,[-.10,0,0]); add(bx(.62,.05,.03,5,.015),S('','#54d8ff',.25,{em:'#1c7ea8',ei:.8}),sx*.82,.30,.52,g); }
  add(bx(.46,.42,.72,5,.07),S('','#22344c',.52,{env:.8}),0,-.10,.28,g,[-.08,0,0]);
  gab(g);
}
function hujan(A) {
  const { W, tiap, rnd, aspM, pavM } = A, n = 1900, m = new THREE.InstancedMesh(new THREE.BoxGeometry(0.0014, 0.16, 0.0014), new THREE.MeshBasicMaterial({ color: '#dceeff', transparent: true, opacity: 0.13, depthWrite: false }), n), M = new THREE.Matrix4();
  m.material.onBeforeCompile = (h) => { h.fragmentShader = h.fragmentShader.replace('void main() {', 'void main() { if (gl_FragCoord.w > 0.5) discard;'); };
  m.userData.ndSkip = true; m.frustumCulled = false; m.renderOrder = 8; W.add(m);
  tiap((s) => { const k = s.hujan || 0, t = s.t || 0, c = s.pusat || [0, 0, 0]; m.visible = k > 0.02; m.count = Math.round(n * k); aspM.roughness = 0.72 - 0.52 * k; pavM.roughness = 0.82 - 0.42 * k;
    if (m.visible) { for (let i = 0; i < m.count; i++) { const y = 8 - ((t * (10 + 2 * rnd(i, 4)) + rnd(i, 1) * 8) % 8); M.makeRotationZ(0.075); M.setPosition(c[0] + (rnd(i, 2) - 0.5) * 11 - 0.075 * y, c[1] + y, c[2] + (rnd(i, 3) - 0.5) * 13); m.setMatrixAt(i, M); } m.instanceMatrix.needsUpdate = true; } });
}
