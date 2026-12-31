import { clamp, lerp, ramp, sin, abs, q, E, cam, K, m, A, X, TX, balon, potret, film, JL } from './director.js';
import { MALAM_NEON, lampuMuka } from './lighting.js';
import { UTAMA } from './toon.js';
export const TOTAL = 1330;
// Timing mengikuti urutan referensi 44,3 detik; tokoh/branding/chat original.
const ST = [["S01",0],["S02",54],["S03",111],["S04",150],["S05",198],["S06",276],["S07",300],["S08",345],["S09",375],["S10",444],["S11",498],["S12",552],["S13",585],["S14",666],["S15",777],["S16",888],["S17",942],["S18",966],["S19",996],["S20",1011],["S21",1107],["S22",1170],["S23",1230],["S24",1275]];
const TR = { S04:['Z'], S09:['W',0,-1], S13:['Z'], S19:['Z'], S23:['Z'] };
const NANDA = { ...UTAMA };
const P = [-6.7,0,-6.55];
const CAR = (x=-6.7,z=-10.2,r=0)=>({ mobilSport:{p:[x,0,z],r:[0,r,0]}, lampuSenja:{p:[-8.95,0,-11.2],r:[0,.18,0]} });
const W = (extra={})=>({ p:{...CAR(),...(extra.p||{})}, hujan:1, pusat:[-6.7,0,-8], malam:1.45, ...(extra.lampu?{lampu:['mobilSport']}:{}) });
const base=(camPos,look,act,extra={})=>({cam:cam(camPos,look,extra.fov||42,extra.roll||0),foc:extra.foc||look,ap:extra.ap??0.0016,light:{...MALAM_NEON,fog:'#14213f',fogD:.021,rim:1.45,rimW:9,rimC:'#8fd8ff',ex:.94,sat:1.14,con:.43,vig:.54,gain:'#d9ecff',lift:'#020612',mutu:{basah:1,genang:1,sinar:1.2,pendar:1.4,neon:3.9,env:1.6,...(extra.mutu||{})},titik:[lampuMuka(-6.7,-6.55,0,8),{c:'#54d8ff',i:10,p:[-10.6,3.4,-12],d:13},{c:'#ff5f9e',i:7,p:[-2.7,3.1,-15],d:12},{c:'#ffb45e',i:8,p:[-9.8,4.2,-20],d:16}]},sh:[-6.7,0,-8],hand:extra.hand??.35,world:W(extra),act});
const orang=(expr='pasrah',extra={},pos=P,scale=1)=>m({...NANDA,expr,L:'down',R:'hold',hr:'rokok',...extra},pos,scale);
const muka=(expr='bendaDiBibir',extra={},api=false)=>base([-6.42,1.50,-5.05],[-6.78,1.36,-6.62],[orang(expr,{R:'hold',hr:undefined,...extra}),X('rokokBibir',{},[-6.66,1.20,-6.30],.30,{order:8}),...(api?[X('korekBesar',{},[-6.50,1.15,-6.05],.26,{order:3})]:[])],{fov:34,ap:.0026});
const lebar=(expr='pasrah',extra={},lampu=true)=>base([-6.7,1.58,-.55],[-6.7,1.12,-8.6],[orang(expr,extra)],{fov:46,ap:.0009,lampu});
const medium=(expr='pasrah',extra={})=>base([-6.25,1.42,-3.15],[-6.75,1.08,-7.2],[orang(expr,extra)],{fov:42,ap:.0016,lampu:true});
const N={
S01:(f,l,s)=>muka('bendaDiBibir',{},true),
S02:(f,l,s)=>{const g=lebar('pasrah');g.cam.pos[2]=-.55+l*.012;return g;},
S03:(f,l,s)=>medium('pasrah',{R:'hold'}),
S04:(f,l,s)=>base([-6.7,17-l*.09,-1.5-l*.05],[-6.7,0,-14.5],[orang('pasrah',{},[-6.7,0,-7.4],.92)],{fov:46,ap:.00035,hand:.12}),
S05:(f,l,s)=>muka('bendaDiBibir'),
S06:(f,l,s)=>base([-5.15,1.18,-3.7],[-6.85,.98,-7.4],[orang('pasrah',{headTilt:8})],{fov:42,lampu:true}),
S07:(f,l,s)=>base([-4.55,.40,-8.15],[-5.82,.38,-8.75],[],{fov:36,ap:.0022,foc:[-5.86,.36,-8.78],lampu:true}),
S08:(f,l,s)=>base([-6.7,.82,-4.35],[-6.7,.68,-10.4],[],{fov:42,ap:.0012,p:{mobilSport:{p:[-6.7,0,-10.2],r:[0,Math.PI,0]}},lampu:true}),
S09:(f,l,s)=>base([-6.55,1.32,-4.15],[-6.65,1.08,-6.4],[orang('pasrah',{hr:'hpB'}),X('hpChat',{},[-6.62,1.02,-5.48],.50,{order:8,roll:-.06})],{fov:40,ap:.002}),
S10:(f,l,s)=>base([-6.35,1.42,-4.35],[-6.72,1.18,-6.6],[orang(s<15.7?'kepo':'pasrah',{hr:'hpB'})],{fov:40,ap:.002}),
S11:(f,l,s)=>base([-6.7,.62,-3.15],[-6.7,.55,-7.4],[orang('pasrah',{},[-6.7,0,-7.15]),m({...NANDA,expr:'pasrah',alpha:.45},[-6.7,-1.55,-6.55],.92)],{fov:44,ap:.0014,lampu:true}),
S12:(f,l,s)=>base([-5.65,1.28,-3.65],[-6.85,1.0,-7.2],[orang('pasrah',{hr:'hpB',...JL(s)},[-6.85+l*.008,0,-6.9+l*.01])],{fov:43,lampu:true}),
S13:(f,l,s)=>base([-6.7,1.28,-4.55],[-6.7,1.02,-7.7],[X('liontinPatah',{},[-6.82+Math.sin(s*1.4)*.03,1.02,-6.48],.30,{order:8,roll:Math.sin(s*1.4)*.06})],{fov:40,ap:.0018,p:{interiorMobil:{p:[-6.7,0,-7.15],r:[0,0,0]}}}),
S14:(f,l,s)=>lebar('pasrah',{R:'eye',hr:undefined}),
S15:(f,l,s)=>medium('pasrah'),
S16:(f,l,s)=>base([-6.45,1.34,-4.55],[-6.85,1.08,-6.7],[orang('pasrah',{R:'reach',hr:undefined},[-7.05,0,-6.75]),X('liontinPatah',{},[-6.48,.78,-6.15],.32,{order:8})],{fov:39,ap:.002}),
S17:(f,l,s)=>{const d=Math.min(1,l/9);return base([-6.7,.58,-4.15],[-6.7,.28,-6.9],[orang('pasrah',{hr:undefined},[-6.7,0,-7.25]),X('liontinPatah',{},[-6.7,.62-.42*d*d,-6.55],.34,{order:8,roll:d*.5}),...(l>8?[X('riakLiontin',{},[-6.7,.16,-6.55],.72,{order:7})]:[])],{fov:42,ap:.0016});},
S18:(f,l,s)=>base([-5.35,1.45,-2.9],[-6.85,1.0,-8.6],[orang('pasrah',{...JL(s)},[-6.95+l*.006,0,-6.2-l*.035])],{fov:44,lampu:true}),
S19:(f,l,s)=>base([-6.7,1.15,-4.9],[-6.7,1.05,-6.6],[X('engineStart',{},[-6.7,1.05,-6.45],.72+Math.min(1,l/6)*.05,{order:8})],{fov:38,ap:.0018,p:{interiorMobil:{p:[-6.7,0,-7.4],r:[0,0,0]}}}),
S20:(f,l,s)=>{const z=-12.8+(s-33.7)*1.55;return base([-6.7,.92,-2.9],[-6.7,.68,z+1.6],[],{fov:44,p:{mobilSport:{p:[-6.7,0,z],r:[0,.03,0]}},lampu:true});},
S21:(f,l,s)=>{const z=-8.35+(s-36.9)*1.85;return base([-1.42,.88,z-.02],[-5.95,.42,z+1.18],[],{fov:42,foc:[-5.80,.34,z+1.55],ap:.0012,mutu:{basah:.04,genang:0,pendar:.35,sinar:.04,env:1.05},p:{mobilSport:{p:[-6.7,0,z],r:[0,0,0]}},lampu:true});},
S22:(f,l,s)=>base([-3.05,1.02,-9.85],[-6.35,.88,-9.85],[m({...NANDA,expr:'pasrah',alpha:.97},[-6.02,.30,-9.85],.58)],{fov:36,ap:.0018,lampu:true}),
S23:(f,l,s)=>base([-6.7,16+l*.06,-5.5],[-6.7,0,-22-l*.12],[],{fov:46,ap:.00035,hand:.12,p:{mobilSport:{p:[-6.7,0,-19-l*.16],r:[0,Math.PI,0]}},lampu:true}),
S24:(f,l,s)=>base([-6.7,1.45,-1.2],[-6.7,.72,-10.5],[X('riakLiontin',{},[-6.7,.18,-6.55],.62,{order:7})],{fov:45,ap:.0008,p:{mobilSport:{p:[-6.7,0,-38],r:[0,Math.PI,0]}}}),
};
const LAIN={THUMB:()=>lebar('pasrah'),UTAMA:potret({...NANDA,expr:'pasrah'}),NANDA:potret({...NANDA,expr:'pasrah'})};
export const {SHOTS,shotAt,camAt,dofAt,lightFor,actorsAt,worldAt}=film({TOTAL,ST,TR,N,lain:LAIN});
