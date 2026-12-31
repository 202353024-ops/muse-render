// Properti original film hujan malam.
HOOK.rokok = (p,x,y,s,o) => { p.stroke([[x,y],[x+s*92,y-14]],12,'#f5f0e6'); p.stroke([[x+s*72,y-11],[x+s*94,y-15]],12,'#ff8a2a'); p.ell(x+s*96,y-15,6,6,'#ffd23a',0); for(let i=0;i<3;i++) p.stroke(curve([x+s*(68+i*7),y-22-i*10],[x+s*(92+i*12),y-82-i*30],[x+s*(66+i*20),y-142-i*38],12),6-i,'rgba(220,230,245,.5)'); };
HOOK.korek = (p,x,y,s,o) => { p.poly(rrect(x-20,y-4,x+20,y+66,8),'#202b3d',8); p.poly(rrect(x-20,y-18,x+20,y+2,5),'#8a94a4',6); p.poly([[x,y-76],[x+24,y-24],[x,y-8],[x-24,y-24]],'#ffb02e',6); p.poly([[x,y-50],[x+11,y-22],[x,y-10],[x-11,y-22]],'#fff0a0',0); for(let i=0;i<7;i++) p.stroke([[x,y-24],[x+(i-3)*13,y-58-Math.abs(i-3)*5]],3,'#ffd23a'); };
// Liontin hati love utuh emas-merah dengan retakan patah; bentuk ❤ harus terbaca seketika.
export const liontinPatah = (p,o={}) => { const y=o.y||620;
  const heart=(cx,cy,w,h)=>[
    ...curve([cx,cy-h*.32],[cx-w*.08,cy-h*.54],[cx-w*.27,cy-h*.56],18),
    ...curve([cx-w*.27,cy-h*.56],[cx-w*.50,cy-h*.54],[cx-w*.52,cy-h*.22],18),
    ...curve([cx-w*.52,cy-h*.24],[cx-w*.49,cy+h*.12],[cx,cy+h*.50],22),
    ...curve([cx,cy+h*.50],[cx+w*.49,cy+h*.12],[cx+w*.52,cy-h*.24],22),
    ...curve([cx+w*.52,cy-h*.22],[cx+w*.50,cy-h*.54],[cx+w*.27,cy-h*.56],18),
    ...curve([cx+w*.27,cy-h*.56],[cx+w*.08,cy-h*.54],[cx,cy-h*.32],18)];
  // rantai V dua sisi menyambung ke ring tepat di lekuk atas hati
  p.stroke([[300,y-360],[500,y-198]],8,'#8a5a10'); p.stroke([[700,y-360],[500,y-198]],8,'#8a5a10');
  for(const side of [-1,1]) for(let i=0;i<10;i++){ const t=i/9, x=500+side*(200-200*t), yy=(y-360)+t*162; p.ell(x,yy,13,18,'rgba(255,205,82,.55)',5); }
  p.ell(500,y-198,30,30,'rgba(255,205,82,.18)',10);
  p.poly([[500,y-170],[468,y-128],[532,y-128]],'#d99a22',8);
  const outer=heart(500,y,478,510), inner=heart(500,y+4,406,438);
  p.poly(outer.map(([x,yy])=>[x+16,yy+20]),'rgba(0,0,0,.42)',0);
  p.gradFill(outer,'#ffe98f','#a96d0d',DEF_LIGHT); p.poly(outer,null,12);
  p.gradFill(inner,'#ff5b72','#8f0f2d',DEF_LIGHT); p.poly(inner,null,7);
  // retakan patah zig-zag dari lekuk atas ke ujung bawah, tanpa menghilangkan siluet love
  const crack=[[500,y-142],[466,y-82],[526,y-38],[470,y+28],[524,y+82],[488,y+142],[500,y+218]];
  p.stroke(crack,17,'rgba(45,8,18,.88)'); p.stroke(crack,6,'#ffd977');
  p.stroke(curve([350,y-190],[292,y-105],[330,y+8],16),15,'rgba(255,255,255,.48)');
  p.ell(358,y-184,48,20,'rgba(255,255,255,.62)',0);
  p.stroke(curve([650,y-190],[708,y-105],[670,y+8],16),10,'rgba(255,190,205,.34)');
};
export const hpChat = (p,o={}) => { p.poly(rrect(270,70,730,930,52),'#0b0f18',15); p.gradFill(rrect(294,96,706,904,40),'#101827','#070b14',DEF_LIGHT);
  p.g.fillStyle='#e8eef8'; p.g.font='600 34px Fredoka'; p.g.textAlign='left'; p.g.fillText('23.47',330,150);
  // foto profil seperti referensi: avatar lingkaran merah muda, siluet putih, hati merah, online
  p.ell(382,196,58,58,'#e75480',6);
  p.g.save(); p.g.beginPath(); p.g.arc(382,196,54,0,Math.PI*2); p.g.clip();
  p.g.fillStyle='#fff'; p.g.beginPath(); p.g.arc(382,181,25,0,Math.PI*2); p.g.fill();
  p.g.beginPath(); p.g.ellipse(382,245,43,34,0,Math.PI,Math.PI*2); p.g.fill(); p.g.restore();
  p.g.fillStyle='#ff2445'; p.g.font='700 54px Fredoka'; p.g.textAlign='left'; p.g.fillText('❤',455,205);
  p.g.fillStyle='#dbe7f5'; p.g.font='600 27px Fredoka'; p.g.fillText('online',458,240);
  const bubble=(t,y,right,c)=>{ const x=right?392:322,w=right?286:330; p.poly(rrect(x,y,x+w,y+104,28),c,5); p.g.fillStyle='#fff'; p.g.font='600 30px Fredoka'; p.g.textAlign='left'; t.split('\n').forEach((l,i)=>p.g.fillText(l,x+24,y+44+i*38)); };
  bubble('Aku sudah\nberangkat.',300,true,'#2f7fe0'); bubble('Maaf... aku nggak\nbisa lanjut lagi.',452,false,'#26344a'); bubble('Hubungan kita nggak\ndirestui ayahku.',604,false,'#26344a');
  p.poly(rrect(330,800,590,862,31),'#1a2436',4); p.g.fillStyle='#8fa0b8'; p.g.font='500 28px Fredoka'; p.g.fillText('Tulis pesan',356,842); p.ell(652,831,27,27,'#2f7fe0',4); };
export const engineStart = (p,o={}) => {
  p.gradFill(rrect(30,20,970,980,58),'#232a36','#070a11',DEF_LIGHT);
  p.ell(500,478,252,252,'rgba(90,190,255,.14)',0); p.ell(500,478,205,205,'#05080f',10); p.ell(500,478,184,184,'#111927',4);
  p.arc(500,478,184,184,0,360,13,'rgba(205,242,255,.98)'); p.arc(500,478,202,202,0,360,34,'rgba(95,195,255,.20)');
  p.g.fillStyle='#f4fbff'; p.g.font='700 58px Fredoka'; p.g.textAlign='center'; p.g.fillText('ENGINE',500,462); p.g.fillText('START',500,532);
  // satu jari telunjuk ramping dari kanan bawah; ujungnya benar-benar menekan cincin tombol
  const finger=[...curve([1010,900],[900,790],[790,690],18),...curve([790,690],[705,612],[650,592],14),...curve([650,592],[612,582],[606,624],12),...curve([606,624],[618,672],[680,706],12),...curve([700,724],[820,800],[930,1010],18)];
  p.poly(finger.map(([x,y])=>[x-10,y+14]),'rgba(0,0,0,.35)',0);
  p.gradFill(finger,'#f0bd93','#c98255',DEF_LIGHT); p.poly(finger,null,10);
  p.g.save(); p.g.translate(654,626); p.g.rotate(-.72); p.g.beginPath(); p.g.ellipse(0,0,42,30,0,0,Math.PI*2); p.g.fillStyle='#f7d7bd'; p.g.fill(); p.g.lineWidth=7; p.g.strokeStyle='#33241f'; p.g.stroke(); p.g.restore();
  p.stroke(curve([800,724],[842,762],[888,790],10),6,'rgba(122,72,42,.42)');
  p.arc(500,478,196,196,18,64,14,'rgba(225,248,255,.72)');
};
export const riakLiontin = (p,o={}) => { for(let i=0;i<5;i++) p.arc(500,560,62+i*54,(62+i*54)*.30,0,360,6,'rgba(190,225,255,.72)');
  for(let i=0;i<18;i++){ const a=i/18*6.28, r=54+(i%4)*22; p.ell(500+Math.cos(a)*r,548+Math.sin(a)*r*.28-Math.abs(Math.sin(a))*34,5,9,'rgba(230,245,255,.9)',0); }
  p.ell(500,550,58,17,'rgba(255,255,255,.82)',0); };
FACE.sedihMalam = { eye:['lid','lid'], brow:[5,5], mouth:'wave' };

export const rokokBibir=(p,o={})=>{
  // filter cokelat masuk di sudut bibir, batang putih hampir horizontal miring turun sedikit
  p.stroke([[408,496],[790,566]],42,'#241a16');
  p.stroke([[420,498],[548,522]],30,'#d98a3d');
  p.stroke([[548,522],[748,559]],30,'#f8f3e9');
  p.stroke([[716,553],[772,564]],30,'#ff7a26');
  p.ell(786,567,24,24,'rgba(255,140,40,.38)',0); p.ell(786,567,13,13,'#ffd23a',0);
  p.ell(438,501,25,13,'#b85c68',5); p.stroke(curve([398,498],[430,512],[466,506],10),7,'#6e3038');
  for(let i=0;i<2;i++) p.stroke(curve([790+i*16,548-i*14],[852+i*22,448-i*34],[820+i*34,330-i*30],14),13-i*4,'rgba(214,226,240,.13)');
};
export const korekBesar=(p,o={})=>{
  // lengan kaus putih menyambung ke tangan, bukan tangan melayang
  p.poly([[300,1000],[360,790],[470,700],[610,730],[700,850],[720,1000]],'#eef2f8',11);
  p.poly([[360,790],[470,700],[610,730],[650,800],[520,850],[410,850]],'#dbe4f2',0);
  // tangan menggenggam badan korek; ibu jari di roda, empat jari melilit sisi depan
  p.poly(curve([360,980],[350,800],[430,700],16).concat(curve([430,700],[520,650],[620,700],14),curve([620,700],[700,770],[690,980],16)),'#dfa273',11);
  p.poly(rrect(438,650,562,940,24),'#17202e',12); p.poly(rrect(438,610,562,664,14),'#9aa5b5',9);
  p.ell(500,628,34,18,'#596579',6); p.poly(rrect(462,730,538,790,8),'rgba(122,199,79,.62)',0);
  for(let i=0;i<4;i++){ const y=716+i*58; p.poly(curve([424,y],[500,y-28],[584,y+4],12).concat(curve([584,y+4],[592,y+38],[520,y+48],10),curve([520,y+48],[452,y+50],[424,y+28],10)),i%2?'#e8ad7d':'#f0bd93',8); }
  p.poly(curve([610,690],[560,610],[492,590],14).concat(curve([492,590],[452,592],[452,632],10),curve([452,632],[510,680],[580,730],12)),'#f0bd93',9);
  p.poly(curve([500,420],[552,508],[524,578],12).concat(curve([524,578],[500,600],[476,578],8),curve([476,578],[448,508],[500,420],12)),'rgba(255,150,40,.94)',0);
  p.poly(curve([500,488],[530,532],[516,570],10).concat(curve([516,570],[500,582],[484,570],8),curve([484,570],[470,532],[500,488],10)),'rgba(255,240,175,.96)',0);
  p.ell(500,574,13,20,'rgba(120,190,255,.80)',0);
};

// jeans bercelah: dua kaki terbaca terpisah, tidak seperti rok (override film)
HOOK.jeansLebarNanda = (p, x, o) => {
  const gl = mul(o.pant, [0.78, 0.76, 0.88]);
  for (const s of [-1, 1]) {
    let u, v;
    if (o.jln !== undefined) { const f = o.jln + (s > 0 ? Math.PI : 0), lat = o.lat || 0; u = x + s * 52 * (1 - 0.72 * Math.abs(lat)) + lat * -62 * Math.cos(f); v = 966 - Math.max(0, Math.sin(f)) * 40; }
    else if (o.fL || o.fR) { const F = (s < 0 ? o.fL : o.fR) || [s * 54, 0]; u = x + F[0]; v = 966 + F[1]; }
    else { const up = o.step === undefined ? 0 : Math.max(0, Math.sin(o.step + (s > 0 ? Math.PI : 0))) * 54; u = x + s * 54; v = 966 - up; }
    const hip = x + s * 40, top = 738 + (o.cr || 0);
    p.poly([[hip - 30, top], [hip + 30, top], [u + 46, v - 48], [u + 48, v - 18], [u - 44, v - 18], [u - 42, v - 48]], o.pant, 10);
    p.stroke([[u - 42, v - 34], [u + 44, v - 34]], 5, gl);
    p.stroke(curve([hip + s * 16, top + 36], [u + s * 22, (top + v) / 2], [u + s * 28, v - 54], 10), 4, gl);
    p.poly([[u - 42, v - 20], [u + 30, v - 20], ...curve([u + 58, v - 12], [u + 62, v + 8], [u + 48, v + 14], 8), [u - 46, v + 14], ...curve([u - 54, v], [u - 50, v - 16], [u - 42, v - 20], 6)], '#ffffff', 9);
    p.poly(rrect(u - 50, v + 8, u + 54, v + 22, 7), '#eef1f4', 8);
  }
  if (!o.back) for (const s of [-1, 1]) p.stroke(curve([x + s * 62, 762], [x + s * 52, 788], [x + s * 34, 794], 6), 5, gl);
};
