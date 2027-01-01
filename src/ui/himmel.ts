// Himmel über der Karte: Tag und Nacht nach dem echten Sonnenstand, Schnee, Farben der Jahreszeiten und alle Lichter.
// Die Rechnung steht in src/sim/klima.ts. Hier wird nur gezeichnet, als eigene Lagen über der fertigen Karte.
import topo from '../assets/earth-topology.png';
import { CITIES } from '../sim/data';
import { BREIT, HOCH, JE_KM, SCHNEE_AB, SCHNEE_VOLL, T_BREITE, T_VON, jahrestag, klimabild, lampen, ortswetter, sonne, sonnenhoehe } from '../sim/klima';
import { ORTE } from './orte';
import { GLSL, mercY, program } from './relief';
type C = CanvasRenderingContext2D; type Pr = (p: [number, number]) => [number, number] | null;
export interface Blick { W: number; H: number; cx: number; cy: number; k: number }
/** Ein Licht auf der Karte: Bildpunkt, Halbmesser, Länge, Breite, Zahl der Fenster */
export interface Licht { x: number; y: number; r: number; lon: number; lat: number; n: number }
const z = (n: number) => { const s = String(n); return /\./.test(s) ? s : s + '.'; };
const FS = `#version 300 es
${GLSL}
out vec4 o;uniform vec4 v;uniform vec2 s;uniform sampler2D ka,kb,mk,ele;uniform float mx,tag,zeit,kraft;uniform vec2 sun,off;uniform int art;
vec4 klima(vec2 g){vec2 u=vec2(g.x/360.+.5,g.y/180.+.5);return mix(texture(ka,u),texture(kb,u),mx);}
float grad(float r,vec2 g){float e=texture(ele,vec2(g.x/360.+.5,.5-g.y/180.)).r;return r*${z(T_BREITE)}+${z(T_VON)}-e*HOEHE*${z(JE_KM)};}
float buckel(float t,float m,float w){float d=mod(t-m+182.6,365.2)-182.6;return exp(-d*d/(w*w));}
float flocken(vec2 p,float S,float r,float v,float dicht,float n){vec2 q=(p+vec2(sin(zeit*.35+n)*9.,zeit*v))/S+n*17.3,i=floor(q);float a=h(i+n),b=h(i+31.7+n);vec2 m=.2+.6*vec2(h(i+7.1),h(i+3.3));float d=length(q-i-m)*S;return step(a,dicht)*(.55+.45*b)*(1.-smoothstep(r*.35,r,d));}
void main(){vec2 g=geo(gl_FragCoord.xy,v,s),gk=pl(g);vec4 q=klima(g);
 if(art==0){ // Boden: Farben der Jahreszeit, darauf der Schnee
  float land=texture(mk,gl_FragCoord.xy/s).r;if(land<.01){o=vec4(0.);return;}
  float n1=f(gk*1.7,4),n2=f(gk*13.+n1*3.,4),t=grad(q.r,g)+(n1-.47)*4.5;float c=smoothstep(${z(-SCHNEE_AB)},${z(-SCHNEE_VOLL)},-t)*q.b;
  float a=smoothstep(.10,.62,c+(n2-.47)*.75*(1.-c*.6))*smoothstep(.02,.2,c);
  float d=mod(tag+(g.y<0.?182.6:0.),365.2),l=q.a*(.75+.5*(n2-.47)*2.);vec3 col=vec3(0.);float al=0.;
  vec4 her=vec4(.66,.37,.12,.23*buckel(d,292.,26.)),kahl=vec4(.50,.41,.30,.30*buckel(d,12.,52.)),fr=vec4(.42,.66,.22,.20*buckel(d,128.,24.));
  // Das Satellitenbild zeigt den hohen Norden im Winter. Im Sommer wird er grün
  float so=.55*buckel(d,196.,62.)*smoothstep(50.,60.,g.y)*smoothstep(5.,11.,t);
  col=her.rgb*her.a+kahl.rgb*kahl.a+fr.rgb*fr.a;al=her.a+kahl.a+fr.a;col*=l;al*=l;col=col*(1.-so)+mix(vec3(.36,.42,.25),vec3(.50,.53,.34),n2)*so;al=al*(1.-so)+so;
  // Licht von Nordwesten, damit Berge auch unter Schnee plastisch bleiben
  vec2 e=vec2(.10,-.10)/max(.4,cos(radians(g.y)));float hang=clamp((texture(ele,vec2((g.x+e.x)/360.+.5,.5-(g.y+e.y)/180.)).r-texture(ele,vec2((g.x-e.x)/360.+.5,.5-(g.y-e.y)/180.)).r)*5.+(n2-.47)*.9,-1.,1.);
  float w=a*.76;col=col*(1.-w)+mix(vec3(.97,.98,1.),vec3(.62,.70,.83),clamp(.22+hang*.6,0.,1.))*w;al=al*(1.-w)+w;o=vec4(col,al)*land;return;}
 // Himmel: Schneewolken, Dämmerung, Nacht, darüber die Flocken
 vec2 p=off+gl_FragCoord.xy-s*.5;float n=f(gk*.8+3.,4),kalt=smoothstep(-1.5,1.,-grad(q.r,g)),fall=smoothstep(.12,.85,q.g+(n-.47)*.5)*kalt;
 float sh=degrees(asin(clamp(sin(radians(g.y))*sin(sun.y)+cos(radians(g.y))*cos(sun.y)*cos(radians(g.x)-sun.x),-1.,1.)));
 float nacht=(1.-smoothstep(-11.,3.,sh))*kraft,rot=exp(-(sh+.5)*(sh+.5)/14.)*kraft;
 if(art==2){o=vec4(smoothstep(.38,.62,nacht));return;}
 vec4 c=vec4(vec3(.80,.84,.90),1.)*fall*.34;vec4 r=vec4(vec3(.86,.42,.24),1.)*rot*.17;c=r+c*(1.-r.a);vec4 u=vec4(vec3(.022,.045,.125),1.)*nacht*.70;c=u+c*(1.-u.a);
 if(fall>.02){float e=max(max(flocken(p,17.,1.5,17.,fall*.55,1.),flocken(p,27.,2.1,26.,fall*.6,2.)),flocken(p,43.,2.9,37.,fall*.55,3.))*(1.-.35*nacht)*min(1.,fall*2.);c=vec4(1.)*e+c*(1.-e);}
 o=c;}`.replace('HOEHE', '6.4');
const gluehen = (rgb: string, kern = .12) => { const c = document.createElement('canvas'); c.width = c.height = 64; const x = c.getContext('2d')!, q = x.createRadialGradient(32, 32, 0, 32, 32, 32); q.addColorStop(0, `rgba(${rgb},1)`); q.addColorStop(kern, `rgba(${rgb},.62)`); q.addColorStop(.42, `rgba(${rgb},.16)`); q.addColorStop(1, `rgba(${rgb},0)`); x.fillStyle = q; x.fillRect(0, 0, 64, 64); return c; };
const wurf = (n: number) => { let s = n * 7919 + 13; return () => (s = (s * 9301 + 49297) % 233280) / 233280; };

export function createHimmel(neu: () => void) {
  const cv = document.createElement('canvas'), P = program(cv, FS, true), ruhig = matchMedia('(prefers-reduced-motion: reduce)'), maske = document.createElement('canvas'), nacht = document.createElement('canvas'), warm = gluehen('255,186,92'), weiss = gluehen('255,244,220'), blitz = gluehen('190,208,255', .3), farbig = { rot: gluehen('255,60,40', .25), gruen: gluehen('60,255,120', .25) };
  let hour = 0, tempo = 0, zeit = 0, letzt = 0, letztH = NaN, kraft = 1, sonn = sonne(0), stand = NaN, bereit = false, maskeNeu = true;
  const bild = [0, 1].map(() => new Uint8Array(BREIT * HOCH * 4)), tex: WebGLTexture[] = [];
  const U = P && Object.fromEntries(['v', 's', 'ka', 'kb', 'mk', 'ele', 'mx', 'tag', 'zeit', 'kraft', 'sun', 'off', 'art'].map(n => [n, P.u(n)])) as Record<string, WebGLUniformLocation | null>;
  if (P && U) {
    const { gl } = P; for (let i = 0; i < 4; i++) { gl.activeTexture(gl.TEXTURE0 + i); gl.bindTexture(gl.TEXTURE_2D, tex[i] = gl.createTexture()!); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, 1, 1, 0, gl.RGBA, gl.UNSIGNED_BYTE, new Uint8Array(4)); for (const [a, b] of [[gl.TEXTURE_MIN_FILTER, gl.LINEAR], [gl.TEXTURE_MAG_FILTER, gl.LINEAR], [gl.TEXTURE_WRAP_S, i === 2 ? gl.CLAMP_TO_EDGE : gl.REPEAT], [gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE]]) gl.texParameteri(gl.TEXTURE_2D, a, b); }
    ['ka', 'kb', 'mk', 'ele'].forEach((n, i) => gl.uniform1i(U[n], i)); const i = new Image(); i.onload = () => { gl.activeTexture(gl.TEXTURE3); gl.bindTexture(gl.TEXTURE_2D, tex[3]); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, i); bereit = true; neu(); }; i.onerror = () => console.warn('Höhenkarte fehlt'); i.src = topo;
  }
  const laden = (i: number, d: Uint8Array) => { const { gl } = P!; gl.activeTexture(gl.TEXTURE0 + i); gl.bindTexture(gl.TEXTURE_2D, tex[i]); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, BREIT, HOCH, 0, gl.RGBA, gl.UNSIGNED_BYTE, d); };
  /** Alle sechs Stunden ein neues Klimabild. Dazwischen wird übergeblendet */
  const klima = () => { const n = Math.floor(hour / 6); if (n === stand) return; if (n === stand + 1) { bild.reverse(); klimabild((n + 1) * 6, bild[1]); } else { klimabild(n * 6, bild[0]); klimabild((n + 1) * 6, bild[1]); } stand = n; bild.forEach((b, i) => laden(i, b)); };
  const male = (art: number, b: Blick) => {
    const { gl } = P!, W = Math.round(b.W), H = Math.round(b.H); if (cv.width !== W || cv.height !== H) { cv.width = W; cv.height = H; } gl.viewport(0, 0, W, H); const y = mercY(b.cy);
    if (maskeNeu && !art) { maskeNeu = false; gl.activeTexture(gl.TEXTURE2); gl.bindTexture(gl.TEXTURE_2D, tex[2]); gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL, true); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, maske); gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL, false); }
    gl.uniform4f(U!.v, b.cx, y, b.k, 0); gl.uniform2f(U!.s, W, H); gl.uniform1f(U!.mx, hour / 6 - stand); gl.uniform1f(U!.tag, jahrestag(hour)); gl.uniform1f(U!.zeit, ruhig.matches ? 0 : zeit); gl.uniform1f(U!.kraft, kraft); gl.uniform2f(U!.sun, sonn.lon * Math.PI / 180, sonn.lat * Math.PI / 180); gl.uniform2f(U!.off, b.cx * Math.PI / 180 * b.k, y * b.k); gl.uniform1i(U!.art, art); gl.clearColor(0, 0, 0, 0); gl.clear(gl.COLOR_BUFFER_BIT); gl.drawArrays(gl.TRIANGLES, 0, 3); return cv;
  };
  const licht = (lon: number, lat: number) => lampen(sonnenhoehe(lon, lat, hour, sonn)) * Math.sqrt(kraft);
  const fleck = (c: C, im: HTMLCanvasElement, x: number, y: number, r: number, a: number) => { c.globalAlpha = Math.min(1, a); c.drawImage(im, x - r, y - r, 2 * r, 2 * r); };
  /** Fenster und Laternen einer Stadt: einmal gewürfelt, danach nur noch skaliert */
  const staedte = new Map<string, HTMLCanvasElement>(), stadt = (id: string, n: number) => { let im = staedte.get(id); if (im) return im; staedte.set(id, im = document.createElement('canvas')); im.width = im.height = 256; const x = im.getContext('2d')!, r = wurf(id.charCodeAt(0) * 31 + id.charCodeAt(1) * 7 + id.charCodeAt(2)); x.globalCompositeOperation = 'lighter'; x.globalAlpha = .34; x.drawImage(warm, 4, 38, 248, 180); for (let i = 0; i < n; i++) { const a = r() * 6.283, q = Math.pow(r(), .62) * 98, px = 128 + Math.cos(a) * q, py = 128 + Math.sin(a) * q * .72, g = 3.4 + r() * 4; x.globalAlpha = .55 + r() * .45; x.drawImage(r() > .8 ? weiss : warm, px - g, py - g, 2 * g, 2 * g); } return im; };
  return {
    /** Weiße Fläche ist Land. Die Karte zeichnet sie, wenn sich der Ausschnitt ändert */
    maske: (b: Blick, f: (x: C) => void) => { const W = Math.round(b.W), H = Math.round(b.H); if (maske.width !== W || maske.height !== H) { maske.width = W; maske.height = H; } const x = maske.getContext('2d')!; x.globalCompositeOperation = 'source-over'; x.clearRect(0, 0, W, H); x.fillStyle = '#fff'; f(x); maskeNeu = true; },
    /** Stellt die Uhr. Im schnellsten Zeitraffer vergeht ein Tag in zwei Sekunden: Dann werden Nacht und Lichter schwächer, damit die Karte nicht flackert */
    uhr: (h: number) => { const now = performance.now() / 1000, dt = Math.min(.2, now - letzt), dh = h - letztH; letzt = now; if (dt > 0 && dh >= 0 && dh < 24) tempo += (dh / dt - tempo) * Math.min(1, dt * 2.5); if (tempo > .05) zeit = (zeit + dt) % 3600; letztH = hour = h; sonn = sonne(h); const x = Math.max(0, Math.min(1, ruhig.matches ? (tempo - 1.5) / 3 : (tempo - 4.5) / 6)); kraft = 1 - (ruhig.matches ? .85 : .66) * x; },
    /** Schnee und Jahreszeit über den Boden legen */
    boden: (c: C, b: Blick) => { if (!P || !bereit) return; klima(); c.drawImage(male(0, b), 0, 0, b.W, b.H); },
    /** Derselbe Schnee noch einmal dünn, auf Dächer und Bäume */
    daecher: (c: C, b: Blick) => { if (!P || !bereit) return; c.globalAlpha = .4; c.drawImage(cv, 0, 0, b.W, b.H); c.globalAlpha = 1; },
    /** Schneefall, Dämmerung und Nacht. Alles, was danach gezeichnet wird, bleibt auch nachts klar zu sehen */
    himmel: (c: C, b: Blick) => { if (!P || !bereit) return; klima(); c.drawImage(male(1, b), 0, 0, b.W, b.H); },
    /** Schneidet eine Ebene so zu, dass sie nur dort bleibt, wo Nacht ist. Gibt null zurück, wenn im Ausschnitt nirgends Nacht ist */
    nurNachts: (im: HTMLCanvasElement, b: Blick, pr: { invert?: (p: [number, number]) => [number, number] | null }) => { if (!P || !bereit) return null; let n = 0; for (const x of [0, .25, .5, .75, 1]) for (const y of [0, .5, 1]) { const p = pr.invert!([x * b.W, y * b.H]); if (p) n = Math.max(n, licht(p[0], p[1])); } if (n < .02) return null; if (nacht.width !== im.width || nacht.height !== im.height) { nacht.width = im.width; nacht.height = im.height; } const x = nacht.getContext('2d')!; x.globalCompositeOperation = 'copy'; x.drawImage(im, 0, 0); x.globalCompositeOperation = 'destination-in'; x.drawImage(male(2, b), 0, 0, im.width, im.height); return nacht; },
    licht, get kraft() { return kraft; },
    /** nah: 0 ferne Karte mit Punkten, 1 Stadtbilder der Kantenlänge Z */
    lichter: (c: C, b: Blick, pr: Pr, ort: (t: typeof CITIES[number]) => [number, number] | null, nah: number, Z: number, l: Licht[]) => {
      const drin = (q: number[] | null, r: number): q is number[] => !!q && q[0] > -r && q[0] < b.W + r && q[1] > -r && q[1] < b.H + r; c.save(); c.globalCompositeOperation = 'lighter';
      if (nah < 1) for (const o of ORTE) { if (o.rang > (b.k < 600 ? 1 : 2)) continue; const q = pr([o.lon, o.lat]); if (!drin(q, 9)) continue; const a = licht(o.lon, o.lat) * (1 - nah); if (a > .02) fleck(c, warm, q[0], q[1], o.rang === 1 ? 5 : 3.6, a * .8); }
      for (const o of l) { const a = licht(o.lon, o.lat); if (a < .02) continue; fleck(c, warm, o.x, o.y, o.r * 1.5, a * .34); const r = wurf(Math.round(o.lon * 977 + o.lat * 3571) & 65535); for (let i = 0; i < o.n; i++) fleck(c, warm, o.x + (r() - .5) * o.r * 1.5, o.y + (r() - .5) * o.r, 2.3, a * .95); }
      for (const t of CITIES) { const q = ort(t); if (!drin(q, Z * .5)) continue; const a = licht(t.lon, t.lat); if (a < .02) continue; const p = Math.pow(t.pop, .4); if (nah < 1) { fleck(c, warm, q[0], q[1], 9 + p * .8, a * (1 - nah) * .95); fleck(c, weiss, q[0], q[1], 4.5, a * (1 - nah)); } if (nah > 0) { const R = Z * (.15 + .0075 * p) * 1.28; c.globalAlpha = a * nah; c.drawImage(stadt(t.id, Math.round(26 + p * 5)), q[0] - R, q[1] - R, 2 * R, 2 * R); } }
      c.restore(); },
    /** Randfeuer eines eigenen Landeplatzes */
    platz: (c: C, x: number, y: number, rx: number, lon: number, lat: number) => { const a = licht(lon, lat); if (a < .02) return; c.save(); c.globalCompositeOperation = 'lighter'; for (let i = 0; i < 12; i++) { const w = i * Math.PI / 6; fleck(c, weiss, x + Math.cos(w) * rx, y + Math.sin(w) * rx * .52, 4, a * .55); } c.restore(); },
    /** Lichter eines Luftschiffs um den Punkt q, Bug in Richtung a, Q: Länge auf dem Schirm. Backbord rot, Steuerbord grün, vorn und hinten weiß, dazu die Fenster der Gondel */
    schiff: (c: C, q: number[], a: number, Q: number, p: [number, number]) => { const s = licht(p[0], p[1]); if (s < .02) return; const g = Math.max(.6, Q / 84); c.save(); c.translate(q[0], q[1]); c.rotate(a); c.globalCompositeOperation = 'lighter';
      const k = c.createLinearGradient(Q * .44, 0, Q * 1.15, 0); k.addColorStop(0, `rgba(255,240,205,${.42 * s})`); k.addColorStop(1, 'rgba(255,240,205,0)'); c.fillStyle = k; c.beginPath(); c.moveTo(Q * .44, 0); c.lineTo(Q * 1.15, -Q * .17); c.lineTo(Q * 1.15, Q * .17); c.fill();
      for (let i = 0; i < 5; i++) fleck(c, warm, Q * (.02 + i * .062), 0, 4.2 * g, s); fleck(c, weiss, Q * .45, 0, 7 * g, s); fleck(c, weiss, -Q * .45, 0, 5 * g, s * .9); fleck(c, farbig.rot, Q * .1, -Q * .115, 6.5 * g, s); fleck(c, farbig.gruen, Q * .1, Q * .115, 6.5 * g, s); c.restore(); },
    /** Wetterleuchten: erhellt nachts die Wolke */
    blitz: (c: C, x: number, y: number, r: number, staerke: number, lon: number, lat: number) => { const a = licht(lon, lat) * staerke; if (a < .03) return; c.save(); c.globalCompositeOperation = 'lighter'; fleck(c, blitz, x, y, r, a * .7); c.restore(); },
    /** Schild mit Ortszeit und Wetter über einer Stadt */
    schild: (c: C, id: string, x: number, y: number, b: Blick) => { const o = ortswetter(id, hour), t = [o.uhr, o.zeit, o.jahr, o.grad, o.schnee].filter(Boolean).join(', '); c.save(); c.font = '600 13px Jost, sans-serif'; c.textBaseline = 'middle'; c.textAlign = 'left'; const w = c.measureText(t).width + 18, X = Math.max(6, Math.min(b.W - w - 6, x - w / 2)), Y = Math.max(74, y - 24); c.beginPath(); c.roundRect(X, Y, w, 24, 7); c.fillStyle = '#141a1cec'; c.fill(); c.strokeStyle = '#ffd27d'; c.lineWidth = 1.2; c.stroke(); c.fillStyle = '#ffe9c0'; c.fillText(t, X + 9, Y + 13); c.restore(); },
  };
}
