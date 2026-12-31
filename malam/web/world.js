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
  const catFisik=(warna,metal=.62)=>new THREE.MeshPhysicalMaterial({color:warna,metalness:metal,roughness:.27,clearcoat:1,clearcoatRoughness:.075,bumpMap:noiseCat,bumpScale:.0007,envMapIntensity:2.15});
  const silver = catFisik('#c9ced8'), biru = catFisik('#1557dc',.48), gelap = new THREE.MeshPhysicalMaterial({color:'#0d1018',metalness:.45,roughness:.42,clearcoat:.65,clearcoatRoughness:.18,bumpMap:noiseKasar,bumpScale:.010,roughnessMap:noiseKasar,envMapIntensity:1.45});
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
    add(bx(.34,.012,1.90,5,.005), biru, sx*.35,.748,1.55,g,[.045,0,0]);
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
    for (let i=0;i<29;i++){ const z=-1.12+i*.076; add(prof([[z,.066],[z+.030,.066],[z+.150,.326],[z+.120,.326]], .008, .002, [], 2, .004), biru, sx*1.050,0,0,g); }
    for (let i=0;i<7;i++){ const z=-1.12+i*.19; add(prof([[z,.34],[z+.048,.34],[z+.27,.60],[z+.222,.60]], .008, .003, [], 2, .006), biru, sx*1.040,0,0,g); }
    // garis karakter + celah pintu halus agar sisi bodi tidak slab datar kosong
    add(prof([[-1.08,.585],[1.08,.608],[1.08,.616],[-1.08,.593]], .006, .002, [], 2, .004), S('', '#5a6270', .4, {m:.5}), sx*1.038,0,0,g);
    for (const dz of [.58,-.82]) add(prof([[dz,.40],[dz+.010,.40],[dz+.010,.68],[dz,.68]], .006, .002, [], 2, .004), S('', '#4a515e', .45, {m:.4}), sx*1.038,0,0,g);
    
    
  }
  // kabin kaca, atap silver
  add(prof([[1.05,.70],[.45,1.04],[.02,1.10],[-.78,1.08],[-1.55,.78],[-1.78,.72]], 1.34, .20, [], 2, .32), new THREE.MeshPhysicalMaterial({color:'#0b1728',metalness:.15,roughness:.045,clearcoat:1,clearcoatRoughness:.03,transparent:true,opacity:.94,thickness:.08,attenuationColor:new THREE.Color('#245a86'),attenuationDistance:.7,envMapIntensity:2.6}), 0,0,0,g);
  add(prof([[.38,1.05],[.0,1.125],[-.72,1.105],[-1.08,.92],[-.72,1.08],[.02,1.09]], 1.16, .07, [], 2, .14), silver, 0,0,0,g);
  // hidung rendah: intercooler lebar, splitter, intake
  add(bx(1.05,.20,.07,5,.03), S('', '#39414d', .35, {m:.7}), 0,.34,2.58,g,[.08,0,0]);
  add(bx(1.96,.075,.28,5,.03), silver, 0,.155,2.44,g); // lip bumper depan menyatu skirt
  for (const sx of [-1,1]) for (let i=0;i<3;i++) add(bx(.085,.020,.30,5,.006), biru, sx*(.72+i*.13),.198,2.52,g,[0,sx*-.35,0]);
  add(bx(1.72,.16,.08,5,.03), gelap, 0,.27,-2.56,g);
  add(bx(1.94,.07,.24,5,.03), silver, 0,.155,-2.46,g); // lip bumper belakang
  // sayap belakang besar silver, endplate biru
  for (const sx of [-1,1]) {
    add(bx(.07,.48,.10,5,.02), gelap, sx*.58,1.02,-2.38,g,[.18,0,0]);
    add(bx(.045,.30,.52,5,.02), biru, sx*1.08,1.30,-2.42,g,[-.08,0,0]);
  }
  add(bx(2.18,.055,.46,5,.025), silver, 0,1.32,-2.42,g,[-.08,0,0]);
  add(bx(2.18,.02,.10,5,.01), biru, 0,1.355,-2.58,g,[-.08,0,0]);
  const lampu = new THREE.MeshPhysicalMaterial({ color:'#fff8e8', emissive:'#dff2ff', emissiveIntensity:.6, roughness:.06, clearcoat:1, transparent:true, opacity:.92, thickness:.12, attenuationColor:new THREE.Color('#bfe6ff'), attenuationDistance:.35 });
  const rem = new THREE.MeshPhysicalMaterial({ color:'#ff2438', emissive:'#ff1028', emissiveIntensity:1.6, roughness:.1, clearcoat:1, transparent:true, opacity:.94, thickness:.16, attenuationColor:new THREE.Color('#ff3048'), attenuationDistance:.22 });
  for (const sx of [-1,1]) {
    add(bx(.60,.17,.05,5,.04), gelap, sx*.63,.595,2.565,g,[0,sx*-.18,0]); const h=add(bx(.52,.12,.04,5,.035), lampu, sx*.63,.595,2.595,g,[0,sx*-.18,0]); h.castShadow=false;
    for (const dx of [-.13,.13]) add(cy(.045,.045,.03,32), lampu, sx*.63+dx,.595,2.615,g,[PI/2,0,0]);
    add(bx(.16,.05,.04,5,.015), S('', '#ff9a2a', .3, {em:'#8a4a00',ei:.7}), sx*.82,.44,2.60,g,[0,sx*-.18,0]);
    add(bx(.40,.12,.06,5,.04), gelap, sx*.74,.34,2.54,g,[0,sx*-.18,0]);
    add(bx(.24,.032,.045,5,.012), gelap, sx*.95,.79,.62,g,[0,0,sx*.30]); { const mir=add(sp(.12,48), silver, sx*1.04,.85,.62,g,[0,sx*-.15,0]); mir.scale.set(.50,.30,1.0); const kaca=add(sp(.105,40), gelap, sx*1.065,.85,.62,g,[0,sx*-.15,0]); kaca.scale.set(.16,.22,.74); }
    add(bx(.025,.030,.20,5,.012), gelap, sx*1.042,.65,-.48,g); // gagang pintu
    for (const z of [1.55,-1.55]) {
      add(cy(.366,.366,.12,64), gelap, sx*.925,.34,z,g,[0,0,PI/2]); // rumah roda gelap rata bodi, tanpa celah tembus di atas ban
    }
    for (const z of [1.55,-1.55]) {
      const r=G(sx*.94,.34,z,g); r.rotation.y=sx>0?PI/2:-PI/2;
      // Skala prosedural mobil sport: diameter ban ±0,66 m, pusat roda 0,34 m, lengkung ±0,75 m.
      add(tor(.258,.072,2*PI,96), new THREE.MeshStandardMaterial({color:'#08090d',roughness:.92,bumpMap:noiseKasar,bumpScale:.020,roughnessMap:noiseKasar}), 0,0,0,r);
      for(let i=0;i<36;i++){ const a=i/36*2*PI; add(bx(.024,.011,.120,1,.003), gelap, Math.cos(a)*.322,Math.sin(a)*.322,0,r,[0,0,a+PI/2]); } // tapak ban rata dinding ban
      add(tor(.218,.020,2*PI,72), S('', '#c3cad4', .22, {m:.9,env:1.1}), 0,0,.070,r);
      add(cy(.170,.170,.035,56), S('', '#2a2f38', .32, {m:.75,env:1.2}), 0,0,.025,r,[PI/2,0,0]);
      add(cy(.120,.120,.045,48), S('', '#767e8a', .25, {m:.9}), 0,0,.04,r,[PI/2,0,0]);
      add(bx(.058,.155,.055,5,.02), S('', '#d99a10', .32, {em:'#6a4a00',ei:.25}), -.128,0,.050,r,[0,0,.22]);
      for(let i=0;i<5;i++){ const a=i*1.257+.35; add(bx(.056,.27,.070,5,.02), S('', '#14171e', .3, {m:.6,env:.9}), Math.cos(a)*.098,Math.sin(a)*.098,.070,r,[0,0,a+PI/2]); }
      add(cy(.026,.026,.11,24), S('', '#9aa3ae', .25, {m:.9}), 0,0,.082,r,[PI/2,0,0]);
      add(cy(.048,.048,.10,28), S('', '#171a20', .3, {m:.7}), 0,0,.080,r,[PI/2,0,0]);
    }
    for (const dx of [.50,.72]) add(cy(.042,.047,.16,24), krom, sx*dx,.235,-2.60,g,[PI/2,0,0]);
  }
  add(bx(1.70,.20,.04,5,.03), gelap, 0,.64,-2.585,g); for (const sx of [-1,1]) for (const [dx,r] of [[.46,.078],[.72,.062]]) add(cy(r,r,.04,48), rem, sx*dx,.64,-2.61,g,[PI/2,0,0]); // empat lampu belakang bulat seperti foto
  const pp=plat('N 2347 DA'); add(pl(.52,.15),pp,0,.42,2.59,g); add(pl(.52,.15),pp,0,.46,-2.59,g,[0,PI,0]);
  const bayangKontak=add(pl(2.35,5.55),new THREE.MeshBasicMaterial({color:'#02040a',transparent:true,opacity:.34,depthWrite:false}),0,.012,0,g,[-PI/2,0,0]); bayangKontak.castShadow=false; bayangKontak.receiveShadow=false; bayangKontak.renderOrder=1; bayangKontak.userData.ndSkip=true;
  gab(g);
  tiap(s=>{ const on=(s.lampu||[]).includes('mobilSport'); lampu.emissiveIntensity=on?4.5:.5; rem.emissiveIntensity=on?2.6:1.2; });
}
function kotaPadat(A) {
  const {THREE,PI,S,G,add,bx,cy,sp,gab,pl,papan,rnd}=A, g=G();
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
  const genang=new THREE.MeshPhysicalMaterial({color:'#0a1626',metalness:.15,roughness:.045,clearcoat:1,clearcoatRoughness:.04,transparent:true,opacity:.72,envMapIntensity:2.4});
  for(let i=0;i<16;i++){ const q=add(pl(1.1+rnd(i,9)*2.2,.55+rnd(i,10)*1.1),genang,-8.8+rnd(i,11)*4.4,.018,-8-i*3.4,g,[-PI/2,0,rnd(i,12)*PI]); q.castShadow=false; q.userData.ndSkip=true; }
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
  add(bx(3.4,2.5,.18,2,.06),S('','#0b1020',.8),0,1.25,-1.15,g); // kaca malam
  for(let i=0;i<42;i++) add(bx(.055,.085,.02),new THREE.MeshStandardMaterial({color:'#ffd98a',emissive:'#b57a28',emissiveIntensity:1.2}),-1.45+(i*37%29)/10,.65+(i*53%17)/10,-1.03,g);
  add(bx(3.2,.42,.75,2,.12),gelap,0,.36,-.45,g,[-.12,0,0]); // dashboard
  add(bx(1.05,.34,.06,2,.03),S('','#050914',.25,{em:'#12365e',ei:.8}),.38,.62,-.72,g,[-.1,0,0]);
  add(pl(.72,.22),papan('23.47',420,130,'#050914','#bfe8ff',76),.38,.82,-.68,g);
  add(bx(1.15,.30,.07,2,.04),gelap,0,1.86,-.82,g); // spion
  add(bx(.92,.18,.03,2,.03),S('','#263650',.08,{m:.3,env:1.8}),0,1.86,-.77,g);
  add(cy(.012,.012,.62,10),S('','#c9a227',.3,{m:.8}),.18,1.38,-.72,g,[0,0,.12]);
  kursi(-.82,-.08,.25,g); kursi(.82,-.08,.25,g);
  add(tor(.30,.035,2*PI,48),gelap,-.62,.72,-.18,g,[-.35,0,0]);
  gab(g);
}
function hujan(A) {
  const { W, tiap, rnd, aspM, pavM } = A, n = 950, m = new THREE.InstancedMesh(new THREE.BoxGeometry(0.0035, 0.34, 0.0035), new THREE.MeshBasicMaterial({ color: '#cfe2ff', transparent: true, opacity: 0.34, depthWrite: false }), n), M = new THREE.Matrix4();
  m.material.onBeforeCompile = (h) => { h.fragmentShader = h.fragmentShader.replace('void main() {', 'void main() { if (gl_FragCoord.w > 0.5) discard;'); };
  m.userData.ndSkip = true; m.frustumCulled = false; m.renderOrder = 8; W.add(m);
  tiap((s) => { const k = s.hujan || 0, t = s.t || 0, c = s.pusat || [0, 0, 0]; m.visible = k > 0.02; m.count = Math.round(n * k); aspM.roughness = 0.72 - 0.52 * k; pavM.roughness = 0.82 - 0.42 * k;
    if (m.visible) { for (let i = 0; i < m.count; i++) { const y = 8 - ((t * (10 + 2 * rnd(i, 4)) + rnd(i, 1) * 8) % 8); M.makeRotationZ(0.045); M.setPosition(c[0] + (rnd(i, 2) - 0.5) * 11 - 0.045 * y, c[1] + y, c[2] + (rnd(i, 3) - 0.5) * 13); m.setMatrixAt(i, M); } m.instanceMatrix.needsUpdate = true; } });
}
