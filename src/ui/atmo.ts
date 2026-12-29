// Leben in den Hintergrundbildern: Laub, Vorhänge, Staub im Licht, Wolken und Wasser bewegen sich im Bild selbst.
// Eine Zeichenfläche liegt über dem Standbild und rechnet es mit kleinen Verschiebungen neu. Maße in Bildpunkten von 1920 × 1080.
import { pic } from './bilder';
const f = (n: number) => { const s = String(n), z = /[.e]/.test(s) ? s : s + '.'; return n < 0 ? `(${z})` : z; };
type Kasten = [number, number, number, number];
const kasten = (k: Kasten, weich = 40) => `kasten(p,vec4(${k.map(f).join()}),${f(weich)})`;
// Bausteine. „d“ verschiebt den Bildpunkt, „c“ ist die Farbe danach.
const laub = (...k: Kasten[]) => k.map(x => `{float m=${kasten(x, 14)}*gruen(textureLod(T,p/B,3.5).rgb);vec2 o=vec2(vn(p*.011+vec2(t*.42,0.))-.5,(vn(p*.013+vec2(7.,t*.37))-.5)*.7)*(11.+9.*vn(vec2(t*.16,3.)))*m;if(rahmen(bild(p+o))<.5&&rahmen(bild(p))<.5)d+=o;}`).join('');
const vorhang = (weite: number, ...k: Kasten[]) => k.map(x => `{float h=clamp((p.y-${f(x[1])})/${f(x[3] - x[1])},0.,1.);d.x+=${kasten(x, 46)}*h*(vn(vec2(p.x*.009+${f(x[0])},t*.24+h*.8))-.5)*${f(weite)};}`).join('');
const pendel = (k: Kasten, weite: number, takt: number) => `d.x+=${kasten(k, 34)}*sin(t*${f(takt)})*${f(weite)}*clamp(p.y/${f(k[3])},0.,1.);`;
const himmel = (...k: Kasten[]) => `{float m=0.;${k.map(x => `m=max(m,${kasten(x, 10)});`).join('')}m*=smoothstep(.5,.72,hell(c))*smoothstep(-.03,.01,c.b-c.r);c*=1.+m*(fbm(p*vec2(.0045,.009)-vec2(t*.022,0.))-.5)*.3;}`;
const sonne = (staerke: number) => `c*=1.+(vn(vec2(t*.085,9.))-.5)*${f(staerke)}*smoothstep(.22,.8,hell(c));`;
const staub = (k: Kasten, staerke = 1) => `c+=vec3(1.,.9,.7)*${kasten(k, 170)}*(.25+hell(c))*${f(staerke)}*(funken(p,150.,2.6,1.)+funken(p,95.,1.8,2.)*.8+funken(p,60.,1.2,3.)*.6);`;
const schatten = (k: Kasten, staerke: number) => `{float m=${kasten(k, 60)}*smoothstep(.42,.72,hell(c));vec2 w=vec2(sin(t*.5)+.6*sin(t*.83+1.),cos(t*.41))*13.;c*=1.-m*${f(staerke)}*smoothstep(.45,.68,fbm((p+w)*vec2(.009,.016)));}`;
const lampe = (x: number, y: number, r: number) => `{float e=length(p-vec2(${f(x)},${f(y)}))/${f(r)};c+=vec3(1.,.72,.38)*exp(-e*e*2.2)*(.05+.05*(vn(vec2(t*.9,${f(x)}))-.5));}`;
/** Dampf oder Rauch: Ursprung, Länge, Zug zur Seite, Breite */
const fahne = (x: number, y: number, lang: number, zug: number, breit: number, staerke: number, farbe: string) => `{float h=(${f(y)}-p.y)/${f(lang)};if(h>0.&&h<1.){float x=p.x-${f(x)}-${f(zug)}*h*h-(vn(vec2(h*3.-t*.35,${f(x)}))-.5)*${f(breit * 2.4)}*h;float b=${f(breit)}*(.25+h);c=mix(c,vec3(${farbe}),exp(-x*x/(b*b))*(1.-h)*smoothstep(0.,.06,h)*smoothstep(.2,.7,fbm(vec2(p.x*.05,p.y*.03+t*.8)))*${f(staerke)});}}`;
interface Raum { d?: string; c: string; bild?: string }
const RAUM: Record<string, Raum> = {
  raum_reederei: { d: laub([80, 200, 322, 478], [330, 380, 388, 500], [705, 170, 990, 486], [1290, 380, 1480, 460]) + vorhang(17, [318, 60, 505, 760], [585, 60, 765, 760]) + vorhang(11, [955, 60, 1112, 560], [1185, 60, 1335, 545], [1500, 60, 1645, 610]),
    c: himmel([80, 60, 385, 560], [700, 100, 990, 500], [1290, 140, 1485, 480]) + sonne(.17) + schatten([1130, 760, 1920, 1080], .16) + lampe(1398, 612, 150) + staub([900, 120, 1960, 1000]) },
  raum_mannschaft: { d: laub([1322, 280, 1500, 545], [1620, 285, 1760, 510]), c: himmel([1245, 280, 1500, 500], [1620, 285, 1760, 480]) + sonne(.16) + schatten([-60, 740, 1000, 1080], .15) + schatten([1130, 700, 1920, 900], .13) + lampe(1405, 285, 170) + fahne(1151, 708, 120, 16, 13, .3, '.96,.94,.9') + fahne(1708, 720, 120, 14, 13, .3, '.96,.94,.9') + staub([700, 240, 1960, 1000], .8) },
  raum_linien: { c: sonne(.17) + schatten([250, 700, 1920, 1000], .2) + schatten([300, 40, 1000, 560], .07) + lampe(300, 620, 170) + lampe(1500, 25, 190) + staub([-100, 60, 1500, 960], .9) },
  raum_kontor: { d: laub([200, 60, 376, 495], [1450, 270, 1580, 490]), c: himmel([20, 60, 376, 470], [1315, 130, 1578, 480]) + sonne(.17) + schatten([900, 700, 1920, 940], .15) + lampe(616, 620, 160) + lampe(1680, 20, 170) + staub([800, 100, 1960, 960], .9) },
  raum_technik: { d: pendel([735, 25, 1170, 383], 7, .55), c: himmel([0, 0, 180, 600], [255, 130, 410, 590], [458, 235, 545, 590], [570, 300, 630, 590]) + sonne(.17) + schatten([450, 660, 1300, 1080], .16) + schatten([1290, 670, 1920, 920], .12) + lampe(976, 222, 130) + staub([60, 160, 1300, 1000]) },
  raum_markt: { d: laub([830, 500, 988, 640]), c: sonne(.2) + `c*=1.+(fbm(p*vec2(.004,.006)+vec2(-t*.03,t*.018))-.5)*.2*${kasten([560, 60, 1330, 760], 200)};` + schatten([160, 740, 900, 1080], .12) + lampe(989, 115, 110) + staub([420, 40, 1420, 1000], 1.5) },
  raum_buero: { c: sonne(.1) + lampe(1020, 198, 200) + lampe(640, 678, 170) + lampe(217, 272, 70) + lampe(895, 282, 70) + lampe(1527, 292, 70) + staub([200, 120, 1750, 900], .7) },
  // Wolken ziehen in zwei überblendeten Lagen, das Wasser kräuselt sich nach vorn hin stärker
  raum_flotte: { d: `{float s=smoothstep(752.,778.,p.y)*(1.-${kasten([-90, 560, 528, 816], 9)})*(1.-${kasten([515, 790, 774, 850], 7)})*(1.-${kasten([1316, 740, 1464, 806], 7)}),n=max(0.,(p.y-752.)/328.),z=1./(n+.05);s*=smoothstep(.015,.16,n);vec2 q=vec2((p.x-960.)*z*.007,z*7.+t*.55);d+=s*vec2((vn(q)-.5)*(4.+13.*n),(vn(q*1.3+vec2(4.,t*.3))-.5)*(2.+7.*n));}`,
    bild: `float w=1.-smoothstep(430.,505.,p.y);if(w>0.){float a=fract(t/64.),b=fract(t/64.+.5);c=mix(bild(p+d-vec2(80.*(a-.5)*w,0.)),bild(p+d-vec2(80.*(b-.5)*w,0.)),abs(1.-2.*a));}else c=bild(p+d);`,
    c: `{float n=max(0.,(p.y-770.)/310.),z=1./(n+.06);c+=vec3(1.,.93,.8)*smoothstep(.03,.2,n)*(1.-smoothstep(.45,.9,n))*smoothstep(.8,.95,vn(vec2(p.x*.045+t*.3,p.y*.5-t*.6)))*smoothstep(.4,.62,hell(c))*.13;}` + sonne(.1) + fahne(1386, 752, 95, -120, 13, .5, '.36,.35,.36') },
};
const KOPF = `#version 300 es
precision highp float;uniform sampler2D T;uniform float t,k;in vec2 v;out vec4 aus;const vec2 B=vec2(1920.,1080.);
float hs(vec2 p){vec3 q=fract(vec3(p.xyx)*.1031);q+=dot(q,q.yzx+33.33);return fract((q.x+q.y)*q.z);}
float vn(vec2 p){vec2 i=floor(p),u=p-i;u=u*u*(3.-2.*u);return mix(mix(hs(i),hs(i+vec2(1,0)),u.x),mix(hs(i+vec2(0,1)),hs(i+vec2(1,1)),u.x),u.y);}
float fbm(vec2 p){return vn(p)*.55+vn(p*2.1+5.)*.29+vn(p*4.3+11.)*.16;}
float hell(vec3 c){return dot(c,vec3(.3,.59,.11));}
vec3 bild(vec2 p){return textureLod(T,p/B,0.).rgb;}
float kasten(vec2 p,vec4 k,float s){vec2 a=smoothstep(k.xy,k.xy+s,p)*(1.-smoothstep(k.zw-s,k.zw,p));return a.x*a.y;}
float rahmen(vec3 c){return smoothstep(.03,.07,c.r-c.g)*smoothstep(.45,.6,hell(c));}
float gruen(vec3 c){return smoothstep(-.05,.02,c.g-c.r)*smoothstep(-.03,.04,c.g-c.b);}
float funken(vec2 p,float S,float r,float n){vec2 q=p/S+vec2(t*.021,-t*.013)*(1.+n*.3)+n*17.+.35*vec2(sin(t*.11+n),cos(t*.09+n*2.)),i=floor(q);float a=hs(i),b=hs(i+31.),e=length(q-i-.5-.27*vec2(sin(t*.23+a*40.),cos(t*.19+b*40.)))*S;return step(.4,a)*smoothstep(r,r*.15,e)*(.35+.65*pow(.5+.5*sin(t*(.5+b)+a*60.),2.))*.42;}
void main(){vec2 p=v*B,d=vec2(0.);vec3 c;`;
const programm = (r: Raum) => `${KOPF}${r.d ?? ''}d*=k;${r.bild ?? 'c=bild(p+d);'}vec3 c0=c;${r.c}aus=vec4(mix(c0,c,k),1.);}`;

export function createAtmo() {
  const cv = document.createElement('canvas'); cv.className = 'atmo'; cv.width = 1920; cv.height = 1080; cv.setAttribute('aria-hidden', 'true');
  const ruhig = matchMedia('(prefers-reduced-motion:reduce)'), fertig = new Map<string, { p: WebGLProgram; tex: WebGLTexture; t: WebGLUniformLocation | null; k: WebGLUniformLocation | null }>(), laedt = new Set<string>();
  let gl: WebGL2RenderingContext | null | undefined, jetzt = '', seit = 0, letzte = 0, laeuft = false, n = 0;
  function anfang() {
    gl = cv.getContext('webgl2', { alpha: false, antialias: false, powerPreference: 'low-power' }); if (!gl) return;
    gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer()); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW); gl.enableVertexAttribArray(0); gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 0, 0);
  }
  cv.addEventListener('webglcontextlost', e => { e.preventDefault(); cv.classList.remove('da'); fertig.clear(); laedt.clear(); jetzt = ''; }); cv.addEventListener('webglcontextrestored', () => { gl = undefined; });
  async function lade(name: string) {
    if (laedt.has(name)) return; laedt.add(name);
    try {
      const i = new Image(); i.src = pic(name); await i.decode(); const x = gl; if (!x || x.isContextLost()) return;
      const p = x.createProgram()!; for (const [art, text] of [[x.VERTEX_SHADER, '#version 300 es\nlayout(location=0) in vec2 a;out vec2 v;void main(){v=vec2(a.x*.5+.5,.5-a.y*.5);gl_Position=vec4(a,0.,1.);}'], [x.FRAGMENT_SHADER, programm(RAUM[name])]] as const) { const s = x.createShader(art)!; x.shaderSource(s, text); x.compileShader(s); x.attachShader(p, s); }
      x.linkProgram(p); const par = x.getExtension('KHR_parallel_shader_compile'); while (par && !x.getProgramParameter(p, par.COMPLETION_STATUS_KHR)) await new Promise(r => setTimeout(r, 30));
      if (!x.getProgramParameter(p, x.LINK_STATUS)) { console.error('Hintergrund', name, x.getAttachedShaders(p)?.map(s => x.getShaderInfoLog(s)).join(' ')); return; }
      const tex = x.createTexture()!; x.bindTexture(x.TEXTURE_2D, tex); x.texImage2D(x.TEXTURE_2D, 0, x.RGBA, x.RGBA, x.UNSIGNED_BYTE, i); x.generateMipmap(x.TEXTURE_2D);
      for (const [a, b] of [[x.TEXTURE_MIN_FILTER, x.LINEAR_MIPMAP_LINEAR], [x.TEXTURE_MAG_FILTER, x.LINEAR], [x.TEXTURE_WRAP_S, x.CLAMP_TO_EDGE], [x.TEXTURE_WRAP_T, x.CLAMP_TO_EDGE]]) x.texParameteri(x.TEXTURE_2D, a, b);
      fertig.set(name, { p, tex, t: x.getUniformLocation(p, 't'), k: x.getUniformLocation(p, 'k') });
    } catch { laedt.delete(name); /* das Standbild bleibt stehen */ }
  }
  /** Höchstens 30 Bilder je Sekunde, das genügt für langsame Bewegung */
  function lauf(z: number) {
    if (!cv.isConnected) { laeuft = false; return; } requestAnimationFrame(lauf); if (z - letzte < 30 || !gl || document.body.classList.contains('flying')) return; letzte = z;
    const r = fertig.get(jetzt); if (!r) return; if (!seit) seit = z; gl.useProgram(r.p); gl.bindTexture(gl.TEXTURE_2D, r.tex); gl.uniform1f(r.t, 20 + z / 1000 % 7200); const a = Math.min(1, (z - seit) / 2500); gl.uniform1f(r.k, a * a * (3 - 2 * a)); gl.drawArrays(gl.TRIANGLES, 0, 3); n++; cv.classList.add('da');
  }
  return {
    get bilder() { return n; }, get bereit() { return fertig.has(jetzt); },
    /** Nach jedem Zeichnen der Oberfläche: Hintergrund der Seite oder null, wenn keiner zu sehen ist */
    zeig(el: HTMLElement | null, an: boolean) {
      const name = el?.dataset.n ?? ''; if (!el || !an || ruhig.matches || !RAUM[name]) { cv.remove(); cv.classList.remove('da'); jetzt = ''; return; }
      if (gl === undefined) anfang(); if (!gl) return; if (cv.parentNode !== el) el.append(cv);
      if (jetzt !== name) { jetzt = name; seit = 0; cv.classList.remove('da'); if (!fertig.has(name)) void lade(name); } if (!laeuft) { laeuft = true; requestAnimationFrame(lauf); }
    },
  };
}
