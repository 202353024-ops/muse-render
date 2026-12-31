// Properti original film hujan malam.
HOOK.rokok = (p,x,y,s,o) => { p.stroke([[x,y],[x+s*92,y-14]],12,'#f5f0e6'); p.stroke([[x+s*72,y-11],[x+s*94,y-15]],12,'#ff8a2a'); p.ell(x+s*96,y-15,6,6,'#ffd23a',0); for(let i=0;i<3;i++) p.stroke(curve([x+s*(68+i*7),y-22-i*10],[x+s*(92+i*12),y-82-i*30],[x+s*(66+i*20),y-142-i*38],12),6-i,'rgba(220,230,245,.5)'); };
HOOK.korek = (p,x,y,s,o) => { p.poly(rrect(x-20,y-4,x+20,y+66,8),'#202b3d',8); p.poly(rrect(x-20,y-18,x+20,y+2,5),'#8a94a4',6); p.poly([[x,y-76],[x+24,y-24],[x,y-8],[x-24,y-24]],'#ffb02e',6); p.poly([[x,y-50],[x+11,y-22],[x,y-10],[x-11,y-22]],'#fff0a0',0); for(let i=0;i<7;i++) p.stroke([[x,y-24],[x+(i-3)*13,y-58-Math.abs(i-3)*5]],3,'#ffd23a'); };
// Setengah liontin hati emas original, seperti simbol yang tertinggal di referensi.
export const liontinPatah = (p,o={}) => { const y=o.y||540; p.stroke(curve([520,90],[500,280],[512,y-170],16),8,'#d8b84a');
  p.ell(512,y-170,22,22,null,9);
  const half=[...curve([512,y-150],[430,y-235],[355,y-150],14),...curve([355,y-150],[345,y-40],[512,y+170],16),[512,y+105],[478,y+72],[512,y+38],[476,y+2],[512,y-34],[480,y-72],[512,y-108],[512,y-150]];
  p.gradFill(half,'#ffe08a','#b98218',DEF_LIGHT); p.poly(half,null,11); p.ell(425,y-125,34,18,'rgba(255,255,255,.55)',0); };
export const hpChat = (p,o={}) => { p.poly(rrect(270,70,730,930,52),'#0b0f18',15); p.gradFill(rrect(294,96,706,904,40),'#101827','#070b14',DEF_LIGHT);
  p.g.fillStyle='#e8eef8'; p.g.font='600 34px Fredoka'; p.g.textAlign='left'; p.g.fillText('23.47',330,150);
  p.ell(360,215,30,30,'#f2a7b8',5); p.g.fillStyle='#ff3b57'; p.g.font='700 44px Fredoka'; p.g.fillText('❤',408,232); p.ell(478,218,9,9,'#ff5a68',0);
  const bubble=(t,y,right,c)=>{ const x=right?392:322,w=right?286:330; p.poly(rrect(x,y,x+w,y+104,28),c,5); p.g.fillStyle='#fff'; p.g.font='600 30px Fredoka'; p.g.textAlign='left'; t.split('\n').forEach((l,i)=>p.g.fillText(l,x+24,y+44+i*38)); };
  bubble('Aku sudah\nberangkat.',300,true,'#2f7fe0'); bubble('Maaf... aku nggak\nbisa lanjut lagi.',452,false,'#26344a'); bubble('Hubungan kita nggak\ndirestui ayahku.',604,false,'#26344a');
  p.poly(rrect(330,800,590,862,31),'#1a2436',4); p.g.fillStyle='#8fa0b8'; p.g.font='500 28px Fredoka'; p.g.fillText('Tulis pesan',356,842); p.ell(652,831,27,27,'#2f7fe0',4); };
export const engineStart = (p,o={}) => { p.gradFill(rrect(60,40,940,960,60),'#252b34','#0c0f16',DEF_LIGHT);
  p.ell(500,470,215,215,'#11151e',12); p.arc(500,470,198,198,0,360,10,'rgba(160,225,255,.95)'); p.arc(500,470,198,198,0,360,26,'rgba(110,200,255,.18)');
  p.g.fillStyle='#eef7ff'; p.g.font='700 58px Fredoka'; p.g.textAlign='center'; p.g.fillText('ENGINE',500,452); p.g.fillText('START',500,522);
  // jari menekan dari kanan bawah
  p.poly(curve([980,980],[830,830],[650,660],16).concat(curve([650,660],[680,590],[760,620],12),curve([760,620],[900,760],[1000,900],14)),'#e2a878',11);
  p.ell(665,640,42,30,'#f3c49b',6); };
export const riakLiontin = (p,o={}) => { for(let i=0;i<5;i++) p.arc(500,560,62+i*54,(62+i*54)*.30,0,360,6,'rgba(190,225,255,.72)');
  for(let i=0;i<18;i++){ const a=i/18*6.28, r=54+(i%4)*22; p.ell(500+Math.cos(a)*r,548+Math.sin(a)*r*.28-Math.abs(Math.sin(a))*34,5,9,'rgba(230,245,255,.9)',0); }
  p.ell(500,550,58,17,'rgba(255,255,255,.82)',0); };
FACE.sedihMalam = { eye:['lid','lid'], brow:[5,5], mouth:'wave' };

export const rokokBibir=(p,o={})=>{ p.stroke([[500,512],[552,536]],28,'#e8a33d'); p.stroke([[546,533],[742,622]],26,'#f7f2e8'); p.stroke([[712,608],[748,625]],26,'#ff7a26'); p.ell(754,628,14,14,'#ffd23a',0); for(let i=0;i<3;i++) p.stroke(curve([748+i*14,600-i*16],[790+i*20,450-i*55],[725+i*34,310-i*50],14),9-i*2,'rgba(220,230,245,.55)'); };
export const korekBesar=(p,o={})=>{ p.poly(rrect(430,700,570,950,24),'#17202e',13); p.poly(rrect(430,660,570,724,16),'#8a94a4',10); p.poly(rrect(452,760,548,820,10),'#7ac74f',0); p.poly([[500,430],[578,622],[500,676],[422,622]],'#ffb02e',10); p.poly([[500,520],[542,620],[500,656],[458,620]],'#fff0a0',0); for(let i=0;i<9;i++) p.stroke([[500,610],[500+(i-4)*36,470-Math.abs(i-4)*18]],5,'#ffd23a'); };
