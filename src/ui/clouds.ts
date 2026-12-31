// Wolken aus der Höhe: ziehende Felder, dazu Gewitter als quellende Türme mit Amboss, Schatten und Wetterleuchten
import { GLSL, mercY, program } from './relief';
export const MAXS = 80;
const FS = `#version 300 es
${GLSL}
out vec4 o;uniform vec4 v;uniform vec2 s;uniform float t;uniform vec4 st[${MAXS}];uniform vec4 sf[${MAXS}];uniform float sd[${MAXS}];uniform int ns;uniform float near;uniform vec3 zug;uniform float alt;
float bil(vec2 p){float x=0.,w=.55;for(int i=0;i<5;i++){float q=abs(2.*n(p)-1.);x+=w*(1.-q);p=R*p*2.1+3.1;w*=.5;}return x;}
// Quellwolken: runde Köpfe aus Zellabständen, in drei Größen
float puff(vec2 p){float x=0.,w=.56;for(int o=0;o<3;o++){vec2 i=floor(p),q=fract(p);float d=9.;for(int a=-1;a<=1;a++)for(int b=-1;b<=1;b++){vec2 e=vec2(a,b);vec2 r=e+.12+.76*vec2(h(i+e+3.7),h(i+e+91.3))-q;d=min(d,dot(r,r)*(1.+.7*h(i+e+17.)));}x+=w*sqrt(max(0.,1.-d*1.05));p=R*p*2.15+vec2(5.3,1.7)+x*.25;w*=.52;}return x;}
// Gewitter: Dichte aus gewundenem Wirbel, dicht im Kern
// Muster und Quellung hängen am Gewitter und ziehen mit ihm
float cell(vec2 g,out float core){float D=0.;core=0.;for(int i=0;i<ns;i++){vec4 q=st[i];float k=max(.25,cos(radians(q.y)));vec2 d=vec2(mod(g.x-q.x+540.,360.)-180.,g.y-q.y)*vec2(k,1.)/q.z;float r=length(d);if(r>1.7||q.w<=0.)continue;vec2 z=vec2(sd[i]*37.,sd[i]*91.);float a=atan(d.y,d.x);float sp=a+log(r+.12)*1.9*sign(q.y)-t*.012*sign(q.y);float arm=.5+.5*cos(sp*2.+1.5*f(d*2.+z,3));float nn=f(d*3.2+z+vec2(t*.006,0.),5);float b=smoothstep(1.25,.25,r+(nn-.5)*1.1)*(.45+.75*arm*smoothstep(.1,.6,r)+.6*smoothstep(.5,.1,r));b=clamp(b*q.w*1.25,0.,1.1);if(b>.01){vec2 m=d*q.z*1.94+z+vec2(t*.004,0.);float pf=puff(m+f(m*.69,3)*.7);D=max(D,smoothstep(.10,.62,b*1.05+(pf-.62)*.7)*(.18+b*.45+pf*.72)*smoothstep(0.,.3,q.w));}core=max(core,smoothstep(1.35,.55,r+(nn-.5)*.5)*q.w);}return D;}
float cov(vec2 gk,vec2 w){float a=f(gk*.16+w*.16,5),b=f((gk+w*.98)*.55+a*2.2,6);return smoothstep(.50,.78,a*.55+b*.62);}
// Werden und Vergehen: Ein zweites Muster wandelt sich mit der Zeit und zieht mit den Wolken. Wo es steigt, quellen sie auf, wo es fällt, fransen sie aus und lösen sich auf
float leben(vec2 p){float i=floor(alt),q=alt-i;q=q*q*(3.-2.*q);return mix(f(p+vec2(i*17.31,i*9.73),3),f(p+vec2((i+1.)*17.31,(i+1.)*9.73),3),q);}
// Ein Wolkenfeld, um x Grad nach Osten gezogen
float feld(vec2 gk,float x){vec2 w=vec2(-x,x*.16);float lb=smoothstep(.30,.60,leben((gk+w)*.34));float base=cov(gk,w)*mix(.74,.52,near)*lb;float bi=bil((gk+w*.99)*mix(1.5,3.4,near)),b2=bil((gk+w*.985)*mix(6.,12.,near)+bi);return base*smoothstep(.35,.95,base*.7+bi*.62)*(.72+.4*b2);}
float dn(vec2 g,out float core){vec2 gk=pl(g);float C=cell(g,core);float d=zug.z<1.?feld(gk,zug.x)*(1.-zug.z):0.;if(zug.z>0.)d+=feld(gk,zug.y)*zug.z;return clamp(max(d,C),0.,2.);}
void main(){vec2 g=geo(gl_FragCoord.xy,v,s);float px=degrees(1./v.z);float k=max(.25,cos(radians(g.y)));float c,c2,c3;float d=dn(g,c);float e=mix(.10,.035,near);float dl=dn(g+vec2(-e/k,e),c2);float sh=dn(g+vec2(-e*2.6/k,e*2.6),c3);
 float li=clamp(.74+(d-dl)*mix(1.4,2.5,smoothstep(.1,.6,c)),.2,1.25);vec3 col=mix(vec3(.60,.66,.75),vec3(1.,.985,.96),li);col*=mix(vec3(1.),vec3(.40,.44,.53),smoothstep(.1,.7,c));col=mix(col,vec3(.86,.88,.93)*li,smoothstep(.86,1.15,d)*.75*smoothstep(.2,.7,c));
 col*=mix(vec3(.985,.965,.915),vec3(1.),smoothstep(.1,.5,c));float fl=0.;for(int i=0;i<ns;i++){vec4 q=sf[i];if(q.z>0.){vec2 z=vec2(mod(g.x-q.x+540.,360.)-180.,g.y-q.y)*vec2(k,1.);fl+=q.z*exp(-dot(z,z)/(q.w*q.w));}}
 float a=smoothstep(.04,.62,d)*mix(.66,.95,smoothstep(0.,.5,c));col+=vec3(.75,.82,1.)*fl*1.5*(.35+d);col=min(col,vec3(1.35));float sa=smoothstep(.10,.8,sh)*.26*(1.-a);
 float rain=smoothstep(.45,1.,c)*(1.-a)*.35;float al=a+(1.-a)*(1.-(1.-sa)*(1.-rain));vec3 rgb=col*a+vec3(.02,.035,.06)*(al-a);rgb+=vec3(.5,.6,1.)*fl*.25*(1.-a);o=vec4(min(rgb,vec3(1.)),min(1.,al));}`;
/** Zug der Wolkenfelder je Spielstunde: 32 km/h auf 48 Grad Breite, in Einheiten von pl() */
export const WOLKEN_KMH = 32; const JE_H = WOLKEN_KMH / 111.2 / Math.cos(48 * Math.PI / 180) * .67;
/** In so vielen Stunden wird aus einem Muster das nächste. Eine Wolke lebt damit ein bis zwei Tage */
export const WANDEL = 18;
/** Nach dieser Strecke löst ein neues Feld das alte weich ab. Sonst würden die Zahlen im Shader zu groß und zu ungenau */
const RUNDE = 400, WECHSEL = 60;
export interface CloudStorm { id: number; lon: number; lat: number; r: number; power: number; /** 0 unsichtbar, 1 voll ausgebildet */ a: number; /** 0 nur Wolke, 1 gemeldet mit Blitzen */ rep: number }
export function createClouds() {
  const cv = document.createElement('canvas'), P = program(cv, FS, true); if (!P) return null; const { gl, u } = P, U = { v: u('v'), s: u('s'), t: u('t'), st: u('st'), sf: u('sf'), ns: u('ns'), sd: u('sd'), near: u('near'), zug: u('zug'), alt: u('alt') }; const fl = new Map<number, { x: number; y: number; k: number; next: number; seed: number }>(); let last = 0, uhr = NaN, zug = 0, dreh = 0, alter = 0;
  return { flashes: fl, draw(W: number, H: number, cx: number, cy: number, k: number, hours: number, storms: CloudStorm[], calm: boolean) {
    const now = performance.now() / 1000, dt = Math.min(.1, now - last); last = now; if (cv.width !== W || cv.height !== H) { cv.width = W; cv.height = H; } gl.viewport(0, 0, W, H); gl.uniform4f(U.v, cx, mercY(cy), k, 0); gl.uniform2f(U.s, W, H); 
    // Der Zug folgt der Spielzeit. Nur das Quellen und Drehen im Inneren bleibt für das Auge gedämpft
    const dh = hours - uhr; uhr = hours; if (Math.abs(dh) < 24) { zug += dh * JE_H; /* Im schnellen Zeitraffer wandeln sie sich etwas gemächlicher, sonst flackert der Himmel */ if (dh > 0) alter = (alter + dh / WANDEL * Math.min(1, Math.sqrt(4 * Math.max(dt, .001) / dh))) % 512; if (zug >= RUNDE) zug -= RUNDE; if (dh > 0 && dt > 0) dreh += dt * Math.min(7, 1.5 * Math.pow(dh / dt / 4, .6)); }
    const m = Math.max(0, (zug - RUNDE + WECHSEL) / WECHSEL); gl.uniform3f(U.zug, zug, zug - RUNDE, m * m * (3 - 2 * m)); gl.uniform1f(U.t, dreh); gl.uniform1f(U.alt, alter); gl.uniform1f(U.near, Math.min(1, Math.max(0, (k / (devicePixelRatio || 1) - 1200) / 3000)));
    const A = new Float32Array(MAXS * 4), B = new Float32Array(MAXS * 4), S = new Float32Array(MAXS); const L = storms.slice(0, MAXS); for (const id of fl.keys()) if (!L.some(s => s.id === id)) fl.delete(id);
    L.forEach((s, i) => { const r = s.r / 111; A.set([s.lon, s.lat, r * 1.15 * (.3 + .7 * s.a), (.55 + s.power * .5) * s.a], i * 4); S[i] = (s.id * .61803) % 1; let f = fl.get(s.id); if (!f) fl.set(s.id, f = { x: 0, y: 0, k: 0, next: now + Math.random() * 2, seed: 1 }); if (now > f.next && !calm && s.a * s.rep > .5) { const a = Math.random() * 6.28, q = Math.random() * .6; f.x = s.lon + Math.cos(a) * q * r / Math.cos(s.lat * Math.PI / 180); f.y = s.lat + Math.sin(a) * q * r; f.k = .5 + Math.random() * .5; f.seed = Math.random(); f.next = now + (Math.random() < .35 ? .12 : (.8 + Math.random() * 3.4) / (.4 + s.power)); } f.k *= Math.exp(-dt * 7); B.set([f.x, f.y, f.k > .02 ? f.k : 0, r * .28], i * 4); });
    gl.uniform4fv(U.st, A); gl.uniform4fv(U.sf, B); gl.uniform1fv(U.sd, S); gl.uniform1i(U.ns, L.length); gl.drawArrays(gl.TRIANGLES, 0, 3); return cv; } };
}
