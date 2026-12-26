// main.js: mesin gambar. Sama untuk semua film; di sinilah gaya ditentukan (cahaya, bayangan, kartu tokoh, AO, warna, blur). Jangan diubah per film.
// Urutan satu frame: dunia + kartu bercahaya -> kedalaman -> bayangan sudut (AO) -> warna akhir -> buram lensa -> buram gerak.
import * as GAMBAR from './toon.js';
import { TOTAL, shotAt, camAt, dofAt, lightFor, actorsAt, worldAt } from './story.js';
import { bangun, muatTekstur } from './dunia.js';
import * as THREE from './lib/three.module.js';
const HURUF = { Lilita: 'LilitaOne_400Regular.ttf', Fredoka: 'Fredoka_600SemiBold.ttf' };
for (const nama in HURUF) { const h = new FontFace(nama, `url(${HURUF[nama]})`); await h.load(); document.fonts.add(h); }
window.PERINGATAN = new Set();

// ---------- layar: ukuran penuh, setengah (#lo), atau kecil (#xs) ----------
const SK = location.hash.includes('xs') ? 1 / 4 : location.hash.includes('lo') ? 1 / 2 : 1, LEBAR = 1080 * SK, TINGGI = 1920 * SK, rad = (d) => d * Math.PI / 180, warna = (c = '#ffffff') => new THREE.Color(c), kanvasBaru = (n) => { const c = document.createElement('canvas'); if (n) c.width = c.height = n; return c; };
const R = new THREE.WebGLRenderer({ canvas: document.getElementById('c'), preserveDrawingBuffer: true, antialias: false }); R.setPixelRatio(1); R.setSize(LEBAR, TINGGI, false);
R.toneMapping = THREE.NoToneMapping; R.outputColorSpace = THREE.SRGBColorSpace; // nada warna dihitung sendiri di lintasan warna
R.shadowMap.type = THREE.PCFSoftShadowMap; R.shadowMap.enabled = true;
const panggung = new THREE.Scene(), kamera = new THREE.PerspectiveCamera(40, LEBAR / TINGGI, 0.08, 1500), TX = await muatTekstur(R.capabilities.getMaxAnisotropy()), DUNIA = bangun(panggung);

// ---------- cahaya: langit + matahari + paling banyak 4 lampu ----------
const kubah = new THREE.HemisphereLight(0xffffff, 0xffffff, 1), matahari = new THREE.DirectionalLight(0xffffff, 2), arahSurya = { value: new THREE.Vector3() }; panggung.add(kubah, matahari, matahari.target);
{ const b = matahari.shadow, n = SK < 1 ? 2048 : 4096; matahari.castShadow = true; b.mapSize.set(n, n); b.radius = 3.2; b.normalBias = 0.025; b.bias = -0.0004; }
panggung.fog = new THREE.FogExp2(0xffffff, 0.01);
const LAMPU = Array.from({ length: 4 }, () => new THREE.PointLight(0xffffff, 0, 14, 1.7)); panggung.add(...LAMPU);

// ---------- langit berawan, juga jadi sumber pantulan benda ----------
const uLangit = { aw: { value: TX.awan }, tt: { value: 0 }, cov: { value: 0.5 }, sd: { value: new THREE.Vector3(0, 1, 0) } }; for (const n of ['top', 'hor', 'awC', 'awS', 'sc']) uLangit[n] = { value: warna() };
const bahanLangit = new THREE.ShaderMaterial({ uniforms: uLangit, fog: false, depthWrite: false, side: THREE.BackSide,
  vertexShader: `varying vec3 vP; void main(){ gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.); vP = position; }`,
  fragmentShader: `uniform vec3 top, hor, awC, awS, sd, sc; uniform sampler2D aw; uniform float tt, cov; varying vec3 vP;
  float cl(vec2 p){ return texture2D(aw, p).r*.62 + texture2D(aw, p*2.7+.31).r*.38; }
  void main(){ vec3 d = normalize(vP); float h = max(d.y, 0.); vec3 c = mix(hor, top, pow(min(h*1.35,1.), .62)); float s = max(dot(d, sd), 0.); c += sc*(pow(s, 6.)*.16 + pow(s, 60.)*.35 + smoothstep(.9992,.9997,s)*4.);
    if (d.y > .008) { vec2 p = d.xz/(d.y+.16)*.085 + vec2(tt*.0009, tt*.0004); float a = cl(p), k = smoothstep(cov, cov+.13, a); float l = cl(p + normalize(sd.xz+.001)*.012); float t = clamp((a-l)*5.+.62, 0., 1.); vec3 q = mix(awS, awC, t)*(1. - .25*smoothstep(cov+.1, cov+.34, a)); c = mix(c, q, k*smoothstep(.008,.12,d.y)*.96); }
    gl_FragColor = vec4(c,1.); }` });
const langit = new THREE.Mesh(new THREE.SphereGeometry(900, 48, 32), bahanLangit); langit.renderOrder = -10; langit.userData.sky = true; panggung.add(langit);
const pantul = { alat: new THREE.PMREMGenerator(R), isi: new THREE.Scene(), tanah: new THREE.Mesh(new THREE.CircleGeometry(800, 32), new THREE.MeshBasicMaterial()), kunci: '', hasil: null }; pantul.tanah.rotation.x = -Math.PI / 2; pantul.tanah.position.y = -3; pantul.isi.add(new THREE.Mesh(langit.geometry, bahanLangit), pantul.tanah);

// ---------- bahan untuk lintasan kedalaman: rgb = arah permukaan, a = jarak ke kamera ----------
const titikND = `varying vec2 vUv; varying vec3 vN; varying float vD; void main(){ vec4 m = modelViewMatrix * vec4(position, 1.); vD = -m.z; vN = normalize(normalMatrix * normal); vUv = uv; gl_Position = projectionMatrix * m; }`;
const bahanND = new THREE.ShaderMaterial({ side: THREE.DoubleSide, vertexShader: titikND, fragmentShader: `varying vec3 vN; varying float vD; void main(){ vec3 n = normalize(vN) * (gl_FrontFacing ? 1. : -1.); gl_FragColor = vec4(n * .5 + .5, vD); }` });
/** kartu berlubang: tokoh ditulis hitam (0,0,0) supaya lintasan warna mengenalinya, daun ditulis menghadap atas */
const berlubang = (tekstur, batas, rgb) => new THREE.ShaderMaterial({ side: THREE.DoubleSide, uniforms: { map: { value: tekstur } }, vertexShader: titikND, fragmentShader: `uniform sampler2D map; varying vec2 vUv; varying float vD; void main(){ if (texture2D(map, vUv).a < ${batas}) discard; gl_FragColor = vec4(${rgb}, vD); }` });
const bayanganLubang = (tekstur, batas, o = {}) => new THREE.MeshDepthMaterial({ map: tekstur, alphaTest: batas, depthPacking: THREE.RGBADepthPacking, ...o });
panggung.traverse((o) => { const t = o.isMesh && o.userData.alphaMap; if (t) { o.customDepthMaterial = bayanganLubang(t, 0.45, { side: THREE.DoubleSide }); o.userData.nd = berlubang(t, '0.45', '.5, 1., .5'); } });

// ---------- kartu tokoh 2.5D: gambar kanvas yang kena cahaya dan bayangan dunia ----------
const SISI = 2.25, bidangKartu = new THREE.PlaneGeometry(SISI, SISI); bidangKartu.translate(0, SISI / 2 - SISI * 0.025, 0); // telapak kaki tepat di titik nol
const bidangSatu = new THREE.PlaneGeometry(1, 1), s1 = kanvasBaru(), s2 = kanvasBaru();
/** noda gelap lembut di bawah telapak */
const nodaKaki = (() => { const c = kanvasBaru(128), g = c.getContext('2d'), pudar = g.createRadialGradient(64, 64, 0, 64, 64, 64); for (const [jarak, alpha] of [[0, 0.85], [0.55, 0.85 * 0.6], [1, 0]]) pudar.addColorStop(jarak, `rgba(14,8,20,${alpha})`); g.fillStyle = pudar; g.fillRect(0, 0, 128, 128); const t = new THREE.CanvasTexture(c, THREE.UVMapping, THREE.RepeatWrapping, THREE.RepeatWrapping); t.anisotropy = 4; t.colorSpace = THREE.SRGBColorSpace; return t; })();
class Kartu {
  constructor() {
    const dasar = { side: THREE.DoubleSide, transparent: true, alphaTest: 0.02 }; this.kanvas = kanvasBaru(); this.g = this.kanvas.getContext('2d'); this.kunci = '';
    this.bercahaya = new THREE.MeshLambertMaterial(dasar); this.datar = new THREE.MeshBasicMaterial({ ...dasar, fog: false }); this.bayangan = bayanganLubang(null, 0.5); this.kedalaman = berlubang(null, '0.50', '0., 0., 0.');
    // kartu selalu disinari seolah menghadap matahari, supaya muka tidak pernah gelap karena arah kartunya
    this.bercahaya.onBeforeCompile = (s) => { s.uniforms.sunV = arahSurya; s.vertexShader = 'uniform vec3 sunV;\n' + s.vertexShader.replace('#include <defaultnormal_vertex>', '#include <defaultnormal_vertex>\n transformedNormal = sunV;'); s.fragmentShader = s.fragmentShader.replace('#include <normal_fragment_begin>', 'float faceDirection = 1.; vec3 normal = normalize(vNormal); vec3 nonPerturbedNormal = normal;'); };
    this.badan = new THREE.Mesh(bidangKartu, this.bercahaya); this.badan.receiveShadow = true; this.badan.customDepthMaterial = this.bayangan; this.badan.userData.nd = this.kedalaman;
    this.noda = new THREE.Mesh(bidangSatu, new THREE.MeshBasicMaterial({ map: nodaKaki, depthWrite: false, transparent: true })); this.noda.rotation.x = -Math.PI / 2; this.noda.renderOrder = 1; this.noda.userData.ndSkip = true;
    this.ukuran(1000); this.sembunyi(); panggung.add(this.badan, this.noda); }
  sembunyi() { this.badan.visible = this.noda.visible = false; }
  /** kanvas dan tekstur baru setiap kali ketajamannya berubah */
  ukuran(px) { this.t?.dispose(); this.px = px; this.kanvas.width = this.kanvas.height = px; const t = this.t = new THREE.CanvasTexture(this.kanvas); t.anisotropy = 4; t.colorSpace = THREE.SRGBColorSpace; for (const m of [this.bercahaya, this.datar, this.bayangan]) m.map = t; this.kedalaman.uniforms.map.value = t; this.kunci = ''; }
  /** gambar ulang hanya kalau isi kartunya berubah */
  gambar(a) { const px = Math.round((a.px || 1400) * SK); if (px !== this.px) this.ukuran(px); if (a.key === this.kunci) return; this.kunci = a.key;
    const g = this.g, u = px / 1000; g.setTransform(1, 0, 0, 1, 0, 0); g.clearRect(0, 0, px, px); g.setTransform(u, 0, 0, u, 0, 0); a.draw(new GAMBAR.Pen(g)); g.setTransform(1, 0, 0, 1, 0, 0);
    if (a.isi !== 0) { const n = a.sisi ?? -1, q = s1.getContext('2d'); // volume lembut: sisi jauh dari matahari digelapkan mengikuti siluet
      s1.width = s1.height = px; q.filter = `blur(${26 * u}px)`; q.drawImage(this.kanvas, n * 34 * u, -30 * u); q.filter = 'none'; q.globalCompositeOperation = 'source-out'; q.fillStyle = '#6a4a8a'; q.fillRect(0, 0, px, px); q.globalCompositeOperation = 'destination-in'; q.drawImage(this.kanvas, 0, 0); q.globalCompositeOperation = 'source-over'; g.globalCompositeOperation = 'multiply'; g.globalAlpha = 0.8; g.drawImage(s1, 0, 0);
      s1.width = s1.height = px; q.filter = `blur(${9 * u}px)`; q.drawImage(this.kanvas, -n * 11 * u, 12 * u); q.filter = 'none'; q.globalCompositeOperation = 'source-out'; q.fillStyle = a.tepi || '#8a7a50'; q.fillRect(0, 0, px, px); q.globalCompositeOperation = 'destination-in'; q.drawImage(this.kanvas, 0, 0); q.globalCompositeOperation = 'source-over'; g.globalCompositeOperation = 'color-dodge'; g.globalAlpha = a.kilau ?? 0.42; g.drawImage(s1, 0, 0); g.globalAlpha = 1; g.globalCompositeOperation = 'source-over'; }
    if (a.garis !== 0) { const r = (a.garis || 7) * u, q = s2.getContext('2d'); s2.width = s2.height = px; for (let i = 0; i < 20; i++) q.drawImage(this.kanvas, r * Math.cos(i * 0.31416), r * Math.sin(i * 0.31416)); q.globalCompositeOperation = 'source-in'; q.fillStyle = '#1f1422'; q.fillRect(0, 0, px, px); g.globalCompositeOperation = 'destination-over'; g.drawImage(s2, 0, 0); g.globalCompositeOperation = 'source-over'; }
    this.t.needsUpdate = true; }
  pasang(a, L) { this.gambar(a); const s = a.s || 1, b = this.badan, m = b.material = a.datar ? this.datar : this.bercahaya;
    b.visible = true; b.position.set(a.x, a.y, a.z); b.scale.set(s * (a.sx || 1), s * (a.sy || 1), s); b.rotation.set(a.pitch || 0, a.yaw ?? Math.atan2(kamera.position.x - a.x, kamera.position.z - a.z), a.roll || 0, 'YXZ'); b.renderOrder = a.order || 2; b.castShadow = a.shadow !== false; b.userData.ndSkip = !!a.noDepth;
    m.color.set(a.tint || '#ffffff').multiplyScalar(a.datar ? 1 / (L.kx ?? 0.5) : L.kartu ?? 1); m.opacity = a.alpha ?? 1; m.depthTest = !a.atas; m.depthWrite = !a.noDepth;
    if (a.blob === false) return; const n = this.noda; n.visible = true; n.position.set(a.x, (a.ground ?? a.y) + 0.012, a.z); n.scale.set(0.62 * s, 0.34 * s, 1); n.material.opacity = 0.75; }
}
const kartu = [], pasangKartu = (daftar, L) => { for (const k of kartu) k.sembunyi(); daftar.forEach((a, i) => (kartu[i] ||= new Kartu()).pasang(a, L)); };

// ---------- lintasan gambar ----------
const sasaran = (w, h, o) => new THREE.WebGLRenderTarget(w, h, { type: THREE.HalfFloatType, ...o }), tajam = { magFilter: THREE.NearestFilter, minFilter: THREE.NearestFilter };
const rtDunia = sasaran(LEBAR, TINGGI, { samples: 4 }), rtND = sasaran(LEBAR, TINGGI, tajam), rtAO = sasaran(LEBAR / 2, TINGGI / 2), rtWarna = sasaran(LEBAR, TINGGI), rtBuram = sasaran(LEBAR / 2, TINGGI / 2), rtLensa = sasaran(LEBAR, TINGGI);
const kotakLayar = new THREE.PlaneGeometry(2, 2), kameraLayar = new THREE.OrthographicCamera(-1, 1, 1, -1, 0, 1), nilai = (o) => Object.fromEntries(Object.entries(o).map(([k, v]) => [k, { value: v }]));
/** satu lintasan layar penuh: jalankan(sasaran), sasaran null = kanvas */
const lintasan = (uniforms, fragmentShader) => { const bahan = new THREE.ShaderMaterial({ uniforms, fragmentShader, toneMapped: false, vertexShader: `varying vec2 vUv; void main(){ gl_Position = vec4(position.xy, 0., 1.); vUv = uv; }` }), s = new THREE.Scene().add(new THREE.Mesh(kotakLayar, bahan)); return (ke) => { R.setRenderTarget(ke); R.render(s, kameraLayar); }; };
const resolusi = new THREE.Vector2(LEBAR, TINGGI), uAO = nilai({ nd: rtND.texture, tf: new THREE.Vector2() }), uWarna = nilai({ col: rtDunia.texture, nd: rtND.texture, ao: rtAO.texture, res: resolusi, ex: 1, sat: 1, kx: 1, con: 1, vig: 0.3, gain: warna(), lift: warna('#000000') });
const uLensa = nilai({ src: rtWarna.texture, nd: rtND.texture, blur: rtBuram.texture, res: resolusi, focus: 5, aperture: 2.4, maxblur: 13, trip: 0 }), uGerak = nilai({ src: rtLensa.texture, nd: rtND.texture, mv: new THREE.Vector2(), bv: new THREE.Vector2(), bc: new THREE.Vector2(0.5, 0.56), mz: 0, bz: 0, bd: 1e3 });
const lintasanAO = lintasan(uAO, `uniform sampler2D nd; uniform vec2 tf; varying vec2 vUv;
  vec3 pos(vec2 uv, float d){ return vec3((uv*2.-1.)*tf, -1.)*d; }
  void main(){ vec4 c = texture2D(nd, vUv); if (c.a <= 0. || dot(c.rgb,c.rgb) < .01) { gl_FragColor = vec4(1.); return; } vec3 n = c.rgb*2.-1., p = pos(vUv, c.a); float o = 0., rot = fract(sin(dot(gl_FragCoord.xy, vec2(12.9898,78.233)))*43758.5453)*6.2832;
    for (int k=0;k<2;k++){ float R = k == 0 ? .16 : .6; vec2 ru = R/c.a/tf*.5; for (int i=0;i<12;i++){ float f = (float(i)+.5)/12.; float a = float(i)*2.39996 + rot; vec2 q = vUv + vec2(cos(a),sin(a))*sqrt(f)*ru; vec4 s = texture2D(nd, q); if (s.a <= 0. || dot(s.rgb,s.rgb) < .01) continue; vec3 v = pos(q, s.a) - p; float d2 = dot(v,v); o += max(0., dot(v,n) - .012*R - .0016*c.a)/(sqrt(d2)+.01)*max(0., 1.-d2/(R*R)); } }
    gl_FragColor = vec4(clamp(1. - o/24.*2.5, 0., 1.)); }`);
const lintasanWarna = lintasan(uWarna, `uniform sampler2D col, nd, ao; uniform vec2 res; uniform float ex, sat, con, vig, kx; uniform vec3 gain, lift; varying vec2 vUv;
  vec3 film(vec3 x){ x = max(vec3(0.), x); return clamp((x*(2.51*x+.03))/(x*(2.43*x+.59)+.14), 0., 1.); }
  void main(){ vec3 c = texture2D(col, vUv).rgb; vec4 N0 = texture2D(nd, vUv); bool kar = N0.a > 0. && dot(N0.rgb,N0.rgb) < .01; float d = N0.a, a = 0., w = 0.; for (int y=-2;y<=2;y++) for (int x=-2;x<=2;x++){ vec2 q = vUv + vec2(x,y)*2./res; float e = texture2D(nd, q).a, k = exp(-abs(e-d)/(d*.03+.01)); a += texture2D(ao, q).r*k; w += k; } a = w > 0. ? a/w : 1.; c *= mix(vec3(1.), mix(vec3(.20,.13,.17), vec3(1.), a), .92);
    if (kar) { c *= gain*kx; c = c/(1. + max(vec3(0.), c-1.)*.85); } else c = film(c*ex*gain); float l = dot(c, vec3(.2126,.7152,.0722)); if (!kar) { c = mix(vec3(l), c, sat); c = mix(c, c*c*(3.-2.*c), con); } c += lift; vec2 q = vUv-.5; c *= 1. - vig*dot(q*vec2(1.,.8), q*vec2(1.,.8))*2.2; gl_FragColor = vec4(max(c, 0.),1.); }`);
const FOKUS = `uniform sampler2D src, nd, blur; uniform vec2 res; uniform float focus, aperture, maxblur; varying vec2 vUv;
  float dep(vec2 uv){ float d = texture2D(nd, uv).a; return d <= 0. ? 400. : d; }
  float coc(float d){ float x = abs(d - focus) - .35; return clamp(x*aperture, 0., d < focus ? maxblur*1.25 : maxblur); }`;
// buram lensa: kumpulkan dulu di setengah resolusi (alpha = blur latar depan yang meluber), lalu campur dengan gambar tajam
const lintasanKumpul = lintasan(uLensa, FOKUS + `
  void main(){ float d0 = dep(vUv), c0 = coc(d0), fg = 0.;
    for (int i=0;i<8;i++){ float a = float(i)*.7854; vec2 q = vUv + vec2(cos(a),sin(a))*maxblur*.8/res; float d = dep(q); if (d < focus && d < d0) fg = max(fg, coc(d)); }
    float R = max(c0, fg); vec3 acc = texture2D(src, vUv).rgb; float wsum = 1.;
    if (R > .4) for (int i=0;i<40;i++){ float fi = float(i); float r = sqrt((fi+.5)/40.)*R; float a = fi*2.39996;
      vec2 uv = vUv + vec2(cos(a), sin(a))*r/res; float ds = dep(uv), cs = coc(ds);
      float w = smoothstep(r-1.5, r+.5, cs + .5); if (ds > d0 + .3) w *= smoothstep(r-1.5, r+.5, c0 + .5);
      vec3 s = texture2D(src, uv).rgb; w *= 1. + 1.6*smoothstep(.72, 1., dot(s, vec3(.333)));   // sorotan jadi bulatan bokeh
      acc += s*w; wsum += w; }
    gl_FragColor = vec4(acc/wsum, fg); }`);
const lintasanLensa = lintasan(uLensa, FOKUS + `
  uniform float trip; void main(){ vec2 o = (vUv-.5)*trip*.0075; vec3 s = vec3(texture2D(src, vUv+o).r, texture2D(src, vUv).g, texture2D(src, vUv-o).b); vec4 b = texture2D(blur, vUv); b.r = texture2D(blur, vUv+o).r; b.b = texture2D(blur, vUv-o).b; float R = max(coc(dep(vUv)), b.a); gl_FragColor = linearToOutputTexel(vec4(mix(s, b.rgb, smoothstep(.7, 2.4, R)), 1.)); }`);
const lintasanGerak = lintasan(uGerak, `uniform sampler2D src, nd; uniform vec2 mv, bv, bc; uniform float mz, bz, bd; varying vec2 vUv;
  float far(vec2 uv){ float d = texture2D(nd, uv).a; return d <= 0. ? 1. : smoothstep(bd, bd*1.18, d); }
  void main(){ vec3 c = texture2D(src, vUv).rgb; float j = fract(sin(dot(gl_FragCoord.xy, vec2(12.9898,78.233)))*43758.5453) - .5;
    vec2 b = bv + (vUv-bc)*bz; float m = far(vUv); if (m > 0. && dot(b,b) > 4e-6) { vec3 a = c*m; float w = m; for (int i=0;i<18;i++){ vec2 q = vUv + b*((float(i)+.5+j)/18.-.5); float k = far(q); a += texture2D(src,q).rgb*k; w += k; } c = mix(c, a/w, m); }
    vec2 v = mv + (vUv-.5)*mz; if (dot(v,v) > 4e-6) { vec3 a = c; float w = 1.; for (int i=0;i<30;i++){ a += texture2D(src, vUv + v*((float(i)+.5+j)/30.-.5)).rgb; w += 1.; } c = a/w; }
    gl_FragColor = linearToOutputTexel(vec4(c, 1.)); }`);

// ---------- menyiapkan satu frame ----------
const pasangKamera = ({ pos, look, roll, fov }) => { kamera.up.set(0, 1, 0); kamera.position.set(...pos); kamera.lookAt(...look); kamera.rotateZ(rad(roll || 0)); kamera.fov = fov; kamera.updateProjectionMatrix(); kamera.updateMatrixWorld(); langit.position.copy(kamera.position); };
const pasangCahaya = (L, pusat) => {
  kubah.intensity = L.hemi; kubah.color.set(L.sky); kubah.groundColor.set(L.ground); matahari.intensity = L.sunI; matahari.color.set(L.sun); panggung.fog.density = L.fogD; panggung.fog.color.set(L.fog);
  for (const [n, k] of [['top', 'top'], ['hor', 'hor'], ['awC', 'awC'], ['awS', 'awS'], ['sc', 'sun']]) uLangit[n].value.set(L[k]); uLangit.cov.value = L.cov ?? 0.5;
  for (const [n, bawaan] of [['ex', 1], ['sat', 1.05], ['con', 0.35], ['vig', 0.3], ['kx', 0.5]]) uWarna[n].value = L[n] ?? bawaan; uWarna.gain.value.set(L.gain || '#ffffff'); uWarna.lift.value.set(L.lift || '#000000');
  // matahari digeser mengikuti adegan supaya bayangannya tetap tajam
  const mendatar = rad(L.az), tegak = rad(L.el), ke = new THREE.Vector3(Math.cos(tegak) * Math.cos(mendatar), Math.sin(tegak), Math.cos(tegak) * Math.sin(mendatar)), c = matahari.shadow.camera, luas = L.bay || 9;
  uLangit.sd.value.copy(ke); arahSurya.value.copy(ke).transformDirection(kamera.matrixWorldInverse); matahari.target.position.copy(pusat); matahari.position.copy(pusat).addScaledVector(ke, 40); Object.assign(c, { left: -luas, right: luas, bottom: -luas, top: luas, near: 1, far: 90 }); c.updateProjectionMatrix();
  LAMPU.forEach((l, i) => { const q = L.titik && L.titik[i]; l.intensity = q ? q.i : 0; if (!q) return; l.distance = q.d || 12; l.position.set(...q.p); l.color.set(q.c); });
  const kunci = [L.top, L.hor, L.az, L.el, L.sun, L.env].join(); if (kunci !== pantul.kunci) { pantul.kunci = kunci; pantul.tanah.material.color.set(L.ground).multiplyScalar(0.5); pantul.hasil?.dispose(); pantul.hasil = pantul.alat.fromScene(pantul.isi, 0.02, 1, 1000); panggung.environment = pantul.hasil.texture; }
  panggung.traverse((o) => { const m = o.isMesh && o.material; if (!m || !m.isMeshStandardMaterial) return; m.userData.e0 ??= m.envMapIntensity; m.envMapIntensity = m.userData.e0 * (L.env ?? 0.6); }); };
const pasangDunia = (w, id) => { for (const n in w.p || {}) if (!DUNIA.P[n]) window.PERINGATAN.add(`Shot ${id}: properti "${n}" tidak ada di dunia.js`); uLangit.tt.value = w.t || 0; DUNIA.keadaan(w); };
/** ganti semua bahan dengan bahan kedalaman untuk sekali gambar, lalu pulihkan */
const gambarKedalaman = () => { const pulihkan = [], kabut = panggung.fog, b = R.shadowMap; panggung.traverse((o) => { if (!o.isMesh) return; const u = o.userData, bahan = o.material, tampak = o.visible; if (u.sky || u.ndSkip) { o.visible = false; pulihkan.push(() => { o.visible = tampak; }); } else { o.material = u.nd || bahanND; pulihkan.push(() => { o.material = bahan; }); } });
  panggung.fog = null; b.enabled = b.autoUpdate = false; R.setRenderTarget(rtND); R.setClearColor(0, 0); R.clear(); R.render(panggung, kamera); b.enabled = b.autoUpdate = true; panggung.fog = kabut; for (const f of pulihkan) f(); };

window.renderFrame = (f) => {
  const shot = shotAt(f), C = camAt(f), L = lightFor(shot, f), F = dofAt(f); pasangKamera(C); pasangCahaya(L, new THREE.Vector3(...(C.bay || C.look))); pasangDunia(worldAt(f), shot.id); pasangKartu(actorsAt(f, GAMBAR), L);
  R.setRenderTarget(rtDunia); R.setClearColor(0, 1); R.clear(); R.render(panggung, kamera); gambarKedalaman();
  const t = Math.tan(rad(C.fov / 2)); uAO.tf.value.set(t * LEBAR / TINGGI, t); lintasanAO(rtAO); lintasanWarna(rtWarna);
  uLensa.focus.value = F.focus; uLensa.aperture.value = F.aperture * LEBAR; uLensa.maxblur.value = (F.maxblur ?? 0.012) * LEBAR; lintasanKumpul(rtBuram);
  if (!(C.mv || C.mz || C.bv || C.bz)) { lintasanLensa(null); return true; }
  uGerak.mv.value.set(...(C.mv || [0, 0])); uGerak.bv.value.set(...(C.bv || [0, 0])); for (const [n, bawaan] of [['mz', 0], ['bz', 0], ['bd', 1e3]]) uGerak[n].value = C[n] || bawaan; lintasanLensa(rtLensa); lintasanGerak(null); return true; };
window.DUNIA = DUNIA; window.TOTAL = TOTAL; window.ready = true;
