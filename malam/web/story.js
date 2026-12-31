import { clamp, lerp, ramp, sin, abs, q, E, cam, K, m, A, X, TX, balon, potret, film, JL } from './director.js';
import { MALAM_NEON, lampuMuka } from './lighting.js';
import { UTAMA } from './toon.js';
export const TOTAL = 1330;
// Timing mengikuti urutan referensi 44,3 detik; tokoh/branding/chat original.
const ST = [["S01",0],["S02",54],["S03",111],["S04",150],["S05",198],["S06",276],["S07",300],["S08",345],["S09",375],["S10",444],["S11",498],["S12",552],["S13",585],["S14",666],["S15",777],["S16",888],["S17",942],["S18",966],["S19",996],["S20",1011],["S21",1107],["S22",1170],["S23",1230],["S24",1275]];
const TR = { S04:['Z'], S09:['W',0,-1], S13:['Z'], S19:['Z'], S23:['Z'] };
const NANDA = { ...UTAMA, pant:'#2b3242' };
const P = [-6.7,0,-6.55];
const CAR = (x=-6.7,z=-10.2,r=0)=>({ mobilSport:{p:[x,0,z],r:[0,r,0]}, lampuSenja:{p:[-8.95,0,-11.2],r:[0,.18,0]} });
const W = (extra={})=>({ p:{...CAR(),...(extra.p||{})}, hujan:1, pusat:[-6.7,0,-8], malam:.020, ...(extra.lampu?{lampu:['mobilSport']}:{}) });
const base=(camPos,look,act,extra={})=>({cam:cam(camPos,look,extra.fov||42,extra.roll||0),foc:extra.foc||look,ap:extra.ap??0.0016,light:{...MALAM_NEON,fog:'#13233f',fogD:.0115,rim:.50,rimW:4,rimC:'#8fd4ff',ex:1.10,sat:1.08,con:.38,vig:.36,...(extra.light||{}),gain:'#dcecf8',lift:'#050b16',mutu:{basah:.50,genang:.38,sinar:.14,pendar:.18,neon:.58,env:.95,...(extra.mutu||{})},titik:[lampuMuka(-6.7,-6.55,0,4.5),{c:'#54d8ff',i:6,p:[-10.6,3.4,-12],d:14},{c:'#ff5f9e',i:1.9,p:[-2.7,3.1,-15],d:13},{c:'#ffb45e',i:1.6,p:[-9.8,4.2,-20],d:17},{c:'#fff0d0',i:3,p:[-5.2,2.6,-4.8],d:9},...(extra.titik||[])]},sh:[-6.7,0,-8],hand:extra.hand??.16,world:W(extra),act});
const orang=(expr='sedihMalam',extra={},pos=P,scale=1)=>m({...NANDA,expr,L:'down',R:'hold',hr:'rokok',...extra},pos,scale);
const muka=(expr='bendaDiBibir',extra={},api=false,l=0)=>base([-5.92+l*.002,1.42,-4.88-l*.006],[-6.84,1.22,-6.62],[orang(expr,{R:'hold',hr:undefined,...extra}),X('rokokBibir',{},[-6.48,1.20,-6.16],.25,{order:8}),...(api?[X('korekBesar',{},[-6.38,1.10,-5.88],.22,{order:9})]:[])],{fov:38,ap:.0011,mutu:{basah:.22,genang:.12,sinar:.10,pendar:.28,neon:.95,env:.78},light:{rim:.42}});
const lebar=(expr='sedihMalam',extra={},lampu=true,l=0)=>base([-3.72+l*.004,1.20,-1.82-l*.010],[-7.05,.80,-8.70],[orang(expr,extra,[-7.12,0,-6.55],1.0)],{fov:46,ap:.0006,lampu,mutu:{pendar:0,neon:.30,basah:0,genang:0,sinar:0}});
const medium=(expr='sedihMalam',extra={},l=0)=>base([-5.55+l*.003,1.34,-3.05-l*.008],[-6.95,1.02,-7.4],[orang(expr,extra,[-7.18,0,-6.55],1.0)],{fov:42,ap:.0007,lampu:true});
const N={
S01:(f,l,s)=>muka('bendaDiBibir',{},true,l),
S02:(f,l,s)=>lebar('pasrah',{},true,l),
S03:(f,l,s)=>medium('pasrah',{R:'hold'},l),
S04:(f,l,s)=>base([-10.8,12.5-l*.07,-2.5-l*.05],[-6.7,0,-13.8],[],{fov:46,ap:.00035,hand:.12}),
S05:(f,l,s)=>muka('bendaDiBibir',{},false,l),
S06:(f,l,s)=>base([-5.05+l*.008,1.18,-3.85-l*.006],[-6.9,.98,-7.4],[orang('sedihMalam',{headTilt:8},[-7.0,0,-6.55])],{fov:42,ap:.0007,lampu:true}),
S07:(f,l,s)=>base([-1.42-l*.006,.88,-8.37+l*.010],[-5.95,.42,-7.17],[],{fov:42,ap:.0012,foc:[-5.80,.34,-6.80],lampu:true,mutu:{basah:0,genang:0,pendar:0,sinar:0,neon:.45,env:.8},p:{mobilSport:{p:[-6.7,0,-8.35],r:[0,0,0]}}}),
S08:(f,l,s)=>base([-6.45+l*.006,.95,-2.65-l*.010],[-6.7,.68,-10.4],[],{fov:42,ap:.00045,p:{mobilSport:{p:[-6.7,0,-10.2],r:[0,Math.PI,0]}},lampu:true,mutu:{basah:.45,genang:.35,sinar:.2,pendar:.45,neon:1.4,env:1}}),
S09:(f,l,s)=>base([-6.48,1.34,-3.82+l*.004],[-6.62,1.02,-6.4],[orang('sedihMalam',{hr:'hpB'},[-7.08,0,-6.55],.90),X('hpChat',{},[-6.42,.98,-5.62],.345,{order:8,roll:-.04})],{fov:42,ap:.0007,mutu:{basah:.14,genang:.07,sinar:.05,pendar:.18,neon:.75,env:.85}}),
S10:(f,l,s)=>base([-6.25+l*.003,1.42,-4.45+l*.006],[-6.85,1.15,-6.6],[orang(s<15.7?'kepo':'pasrah',{hr:'hpB'},[-7.0,0,-6.55])],{fov:40,ap:.0007,lampu:true}),
S11:(f,l,s)=>base([-6.45+l*.004,.78,-2.75-l*.008],[-6.85,.62,-7.4],[orang('sedihMalam',{},[-7.05,0,-7.15])],{fov:44,ap:.0005,lampu:true}),
S12:(f,l,s)=>base([-5.65,1.28,-3.65],[-6.85,1.0,-7.2],[orang('sedihMalam',{hr:'hpB',...JL(s)},[-6.85+l*.008,0,-6.9+l*.01])],{fov:43,lampu:true}),
S13:(f,l,s)=>base([-6.55+l*.002,1.18,-5.32+l*.005],[-6.72,.96,-7.45],[X('liontinPatah',{},[-6.80+Math.sin(s*1.4)*.015,1.04,-6.55],.255,{order:8,roll:Math.sin(s*1.4)*.05})],{fov:45,ap:.0008,mutu:{basah:.08,genang:0,sinar:.04,pendar:.20,neon:.45,env:.85},light:{rim:.45,ex:1.30},titik:[{c:'#ffd9a0',i:5,p:[-5.6,1.7,-5.2],d:8},{c:'#54d8ff',i:3,p:[-8.2,1.9,-5.4],d:8}],p:{interiorMobil:{p:[-6.7,.22,-7.25],r:[0,0,0]}}}),
S14:(f,l,s)=>lebar('pasrah',{R:'eye',hr:undefined},true,l),
S15:(f,l,s)=>medium('pasrah',{},l),
S16:(f,l,s)=>base([-6.35+l*.003,1.34,-4.65+l*.005],[-6.9,1.05,-6.7],[orang('sedihMalam',{R:'reach',hr:undefined},[-7.12,0,-6.75]) ,X('liontinPatah',{},[-6.48,.94,-6.15],.16,{order:8})],{fov:39,ap:.0007,lampu:true}),
S17:(f,l,s)=>{const d=Math.min(1,l/9);return base([-6.45,.66,-3.65-l*.01],[-6.75,.30,-6.9],[orang('sedihMalam',{hr:undefined},[-7.05,0,-7.25]),X('liontinPatah',{},[-6.7,.70-.42*d*d,-6.55],.18,{order:8,roll:d*.5}),...(l>8?[X('riakLiontin',{},[-6.7,.16,-6.55],.58,{order:7})]:[])],{fov:42,ap:.0006,lampu:true});},
S18:(f,l,s)=>base([-5.35,1.45,-2.9],[-6.85,1.0,-8.6],[orang('sedihMalam',{...JL(s)},[-6.95+l*.006,0,-6.2-l*.035])],{fov:44,lampu:true}),
S19:(f,l,s)=>base([-6.7,1.15,-5.22+l*.01],[-6.7,1.05,-6.6],[X('engineStart',{},[-6.7,1.05,-6.45],.395+Math.min(1,l/6)*.03,{order:8})],{fov:38,ap:.0007,mutu:{basah:.12,genang:0,sinar:.06,pendar:.3,neon:.6,env:.75},p:{interiorMobil:{p:[-6.7,0,-7.4],r:[0,0,0]}}}),
S20:(f,l,s)=>{const z=-13.4+(s-33.7)*1.85;return base([-6.15+l*.004,.92,-2.55],[-6.7,.68,z+1.6],[],{fov:44,ap:.00045,p:{mobilSport:{p:[-6.7,0,z],r:[0,.03,0]}},lampu:true,mutu:{basah:.5,genang:.4,sinar:.22,pendar:.5,neon:1.5,env:1}});},
S21:(f,l,s)=>{const z=-8.35+(s-36.9)*1.85;return base([-.85,1.02,z+1.55],[-6.02,.44,z+1.42],[],{fov:43,foc:[-5.76,.34,z+1.55],ap:.0007,mutu:{basah:0,genang:0,pendar:0,sinar:0,neon:.03,env:.70},light:{ex:1.16,fogD:.015},titik:[{c:'#cfe8ff',i:8,p:[-2.2,2.0,z+1.8],d:11},{c:'#ffb45e',i:2,p:[-2.8,.7,z+.4],d:9}],p:{mobilSport:{p:[-6.7,0,z],r:[0,0,0]}},lampu:true});},
S22:(f,l,s)=>base([-1.12+l*.004,1.04,-8.32-l*.004],[-6.02,.80,-10.28],[m({...NANDA,expr:'sedihMalam'},[-5.86,.10,-10.44],.64)],{fov:42,ap:.00035,foc:[-5.86,.82,-10.44],lampu:true,mutu:{basah:0,genang:0,sinar:0,pendar:0,neon:.03,env:.70},light:{rim:.34,rimW:3,ex:1.16,fogD:.015},titik:[{c:'#cfe8ff',i:7,p:[-2.7,2.0,-9.4],d:11}],p:{mobilSport:{p:[-6.72,0,-10.2],r:[0,0,0]}}}),
S23:(f,l,s)=>base([-10.2,8.8+l*.04,-8.5],[-6.7,0,-18-l*.14],[],{fov:46,ap:.0002,hand:.08,p:{mobilSport:{p:[-6.7,0,-17.5-l*.16],r:[0,Math.PI,0]}},lampu:true,mutu:{basah:.45,genang:.3,sinar:.15,pendar:.45,neon:1.3,env:.95}}),
S24:(f,l,s)=>base([-6.45,1.05,-2.35-l*.008],[-6.75,.55,-9.5],[X('riakLiontin',{},[-6.7,.18,-6.55],.62,{order:7})],{fov:45,ap:.0004,p:{mobilSport:{p:[-6.7,0,-38],r:[0,Math.PI,0]}}}),
};
const LAIN={THUMB:()=>lebar('pasrah'),UTAMA:potret({...NANDA,expr:'pasrah'}),NANDA:potret({...NANDA,expr:'pasrah'})};
export const {SHOTS,shotAt,camAt,dofAt,lightFor,actorsAt,worldAt}=film({TOTAL,ST,TR,N,lain:LAIN});
