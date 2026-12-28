// Satellitenkarte: Farbe aus Blue Marble (NASA), Höhen aus der Topographiekarte. Feine Rücken, Wälder und Felder kommen beim Heranfahren dazu.
import marble from '../assets/earth-blue-marble.jpg';
import topo from '../assets/earth-topology.png';
export const GLSL = `precision highp float;
float h(vec2 p){p=fract(p*vec2(.1031,.1030));p+=dot(p,p.yx+33.33);return fract((p.x+p.y)*p.x);}float n(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*f*(f*(f*6.-15.)+10.);return mix(mix(h(i),h(i+vec2(1,0)),f.x),mix(h(i+vec2(0,1)),h(i+1.),f.x),f.y);}
const mat2 R=mat2(.8,.6,-.6,.8);float f(vec2 p,int c){float x=0.,w=.5;for(int i=0;i<c;i++){x+=w*n(p);p=R*p*2.03+7.1;w*=.5;}return x;}
vec2 geo(vec2 px,vec4 v,vec2 s){vec2 p=(px-s*.5)/v.z;vec2 g=vec2(v.x+degrees(p.x),degrees(2.*atan(exp(v.y+p.y))-1.5707963));g.x=mod(g.x+540.,360.)-180.;return g;}
// winkeltreue Ebene in Grad, bei 48° Breite etwa so fein wie ein Längengrad
vec2 pl(vec2 g){return vec2(g.x,degrees(asinh(tan(radians(clamp(g.y,-85.,85.))))))*.67;}`;
const FS = `#version 300 es
${GLSL}
out vec4 o;uniform vec4 v;uniform vec3 s;uniform sampler2D col,ele,rnd;
vec2 gr2(vec2 i){return texelFetch(rnd,ivec2(i)&255,0).rg*2.-1.;}float gn(vec2 p){vec2 i=floor(p),q=p-i,k=q*q*q*(q*(q*6.-15.)+10.);return mix(mix(dot(gr2(i),q),dot(gr2(i+vec2(1,0)),q-vec2(1,0)),k.x),mix(dot(gr2(i+vec2(0,1)),q-vec2(0,1)),dot(gr2(i+1.),q-1.),k.x),k.y);}
float rd(vec2 p,int c){p+=.32*vec2(f(p*1.7,2),f(p*1.7+17.3,2));float x=0.,w=.55,g=1.;for(int i=0;i<c;i++){float q=1.-min(1.,abs(gn(p))*2.1);q*=q;x+=w*q*g;g=clamp(q*1.4,0.,1.);p=R*p*2.07+3.7;w*=.52;}return x;}
vec4 cub(sampler2D t,vec2 u){vec2 z=vec2(textureSize(t,0)),p=u*z-.5,i=floor(p),q=p-i;vec2 w0=q*(-.5+q*(1.-.5*q)),w1=1.+q*q*(-2.5+1.5*q),w2=q*(.5+q*(2.-1.5*q)),w3=q*q*(-.5+.5*q);vec2 a=w1+w2,d=w2/a;vec2 A=(i-.5)/z,B=(i+.5+d)/z,C=(i+2.5)/z;
 return (textureLod(t,vec2(A.x,B.y),0.)*w0.x*a.y+textureLod(t,vec2(B.x,A.y),0.)*a.x*w0.y+textureLod(t,B,0.)*a.x*a.y+textureLod(t,vec2(C.x,B.y),0.)*w3.x*a.y+textureLod(t,vec2(B.x,C.y),0.)*a.x*w3.y)/(w0.x*a.y+a.x*w0.y+a.x*a.y+w3.x*a.y+a.x*w3.y);}
vec2 uv(vec2 g){return vec2(g.x/360.+.5,.5-g.y/180.);}
bool wet(vec3 c){return (c.r<.045&&c.g<.07)||c.b>c.r*1.25&&c.b>c.g*1.02&&c.r<.35;}
float E(vec2 g){return cub(ele,uv(g)).r;}
vec3 vor(vec2 p){vec2 i=floor(p),q=fract(p);float a=9.,b=9.;vec2 id=i;for(int y=-1;y<=1;y++)for(int x=-1;x<=1;x++){vec2 e=vec2(x,y);vec2 r=e+vec2(h(i+e),h(i+e+71.))*.8+.1-q;float d=max(abs(r.x*1.1+r.y*.25),abs(r.y-r.x*.2));if(d<a){b=a;a=d;id=i+e;}else if(d<b)b=d;}return vec3(b-a,h(id+5.),h(id+13.));}
// Farben wie auf einer alten Reliefkarte: gedeckt, warm, mit weichem Licht. Zeichnung und Schatten bleiben erhalten
vec3 alt(vec3 c){c=max(c,0.);float l=dot(c,vec3(.3,.55,.15));c=mix(vec3(l),c,.46);c=.265+.68*pow(c,vec3(.82));return min(c*vec3(1.045,1.,.865),vec3(.93,.91,.85));}
vec3 altSee(vec3 c){float l=dot(c,vec3(.3,.55,.15));c=mix(vec3(l),c,.30);return vec3(.335,.425,.435)+c*vec3(.80,.72,.62);}
void main(){vec2 g=geo(gl_FragCoord.xy,v,s.xy);float px=degrees(1./v.z),kx=max(.25,cos(radians(g.y)));vec2 gk=pl(g);int c=int(clamp(log2(.5/px)+2.,3.,9.));
 float lv=max(0.,log2(px*4096./360.));vec3 C=lv>.5?textureLod(col,uv(g),lv).rgb:cub(col,uv(g)).rgb;C=max(C,0.);float zo=smoothstep(.09,.012,px);
 if(s.z<.5){ // Meer: Tiefe aus der Farbe, dazu Dünung und Glanz
  if(!wet(C))C=vec3(.09,.25,.42);C=max(C,vec3(.03,.105,.185));float sh=smoothstep(.10,.42,C.g);vec3 d=mix(vec3(.012,.050,.105),vec3(.05,.21,.29),sh)+ (C-vec3(.03,.10,.22))*.35;float w=f(gk*.7,5),w2=f(gk*vec2(7.,11.)+w*2.,5);d*=.86+.3*w;d+=vec3(.012,.018,.02)*(w2-.45)*zo;float r=f(gk*vec2(38.,60.)+w2*3.,4);d+=vec3(.05,.06,.065)*pow(r,3.)*zo*.7;d=mix(d,vec3(.72,.80,.86),smoothstep(76.,82.,abs(g.y)+3.*w));o=vec4(altSee(d),1);return;}
 if(wet(C)){vec3 q=vec3(0);float m=0.;for(int i=0;i<16;i++){float a=float(i)*2.4,r=(.10+.045*float(i));vec3 t=textureLod(col,uv(g+vec2(cos(a)/kx,sin(a))*r),0.).rgb;if(!wet(t)){float k=1./(r*r);q+=t*k;m+=k;}}C=m>0.?q/m:vec3(.30,.34,.20);}
 float e0=E(g),st=.09;float ex=E(g+vec2(st/kx,0))-E(g-vec2(st/kx,0)),ey=E(g+vec2(0,st))-E(g-vec2(0,st));vec2 dz=vec2(ex,ey);float ro=clamp(length(dz)*5.+smoothstep(.12,.5,e0)*.65,0.,1.);
 float ee=max(px*1.3,.0035);vec2 F=vec2(3.1,3.1);float A=ro*.27+.016;
 float hu=smoothstep(.40,.68,f(gk*.9+4.,3));A+=hu*.055*(1.-ro);
 #define Z(q) (rd((q)*F,c)*A+f((q)*9.,c)*.03*(1.-ro))
 float z=Z(gk);vec2 dq=vec2(Z(gk+vec2(ee,0))-z,Z(gk+vec2(0,ee))-z)/ee;float zk=mix(.42,.84,zo);vec2 sl=dq*zk+dz*9.;vec3 N=normalize(vec3(-sl,1.));vec3 L=normalize(vec3(-.62,.62,.62));float li=max(dot(N,L),0.)/L.z;
 // Geworfene Schatten: Schritt für Schritt zur Sonne hin, dazu Verdeckung in Tälern
 vec2 sd=normalize(L.xy);float h0=e0*1.25+z*zk,oc=0.,jt=h(gl_FragCoord.xy)*.25+.75;int cs=max(3,c-3);float t=max(px*2.5,.012);for(int i=0;i<11;i++){vec2 q=gk+sd*t*jt;vec2 gq=g+vec2(sd.x/kx,sd.y)*t*jt;float hq=E(gq)*1.25+(rd(q*F,cs)*A)*zk;oc=max(oc,(hq-h0-t*jt*.60)/(.05+t*.6));t*=1.42;}float sha=1.-.50*smoothstep(.0,.8,oc);
 float ea=0.;for(int i=0;i<6;i++){float a=float(i)*1.0472;ea+=E(g+vec2(cos(a)/kx,sin(a))*.30);}float ao=clamp(1.+(e0-ea/6.)*2.6,.74,1.2)*mix(1.,.80+.42*smoothstep(.12,.62,z/max(A,.02)),clamp(ro+hu*.5,0.,1.));
 float lum=dot(C,vec3(.3,.55,.15));float gr=smoothstep(.0,.06,C.g-C.r*.86)*smoothstep(.52,.25,lum);float snow=smoothstep(.55,.75,lum)*smoothstep(.12,.03,max(C.r,max(C.g,C.b))-min(C.r,min(C.g,C.b)));
 C=pow(C,vec3(.80))*1.10;C=mix(vec3(dot(C,vec3(.3,.55,.15))),C,1.06);
 // Wald und Feldflur
 float wo=f(gk*8.+3.*vec2(f(gk*5.,3),f(gk*5.+9.,3)),c);float wf=f(gk*46.+wo*4.,4);float fo=smoothstep(.40,.64,wo+ro*.10+(wf-.47)*.34)*gr;vec3 dark=vec3(.115,.185,.095);
 vec3 vv=vor(gk*26.+wo*.9);vec3 v2=vor(gk*78.+wo*2.);vec3 fd=mix(vec3(.42,.47,.24),vec3(.60,.56,.34),vv.y);fd=mix(fd,vec3(.30,.40,.18),step(.62,vv.z));fd*=.86+.28*v2.y;fd*=mix(.80,1.,smoothstep(.0,.07,v2.x));
 float fk=gr*(1.-ro*.85)*(1.-fo);C=mix(C,mix(C,fd,.42),fk*zo);C=mix(C,mix(C,dark*(.8+.5*wf),.58),fo*mix(.45,.92,zo));C*=.90+.22*wf*zo;
 // Fels und Schnee der hohen Lagen
 float hi=smoothstep(.20,.42,e0+z*.35-.02)*ro;C=mix(C,mix(vec3(.36,.33,.29),vec3(.52,.49,.44),f(gk*30.,4)),hi*.62*(1.-snow));float sn=smoothstep(.37-.0035*max(0.,abs(g.y)-46.),.53,e0+z*.55+.05*(wo-.5))*smoothstep(28.,38.,abs(g.y)+e0*22.);C=mix(C,vec3(.93,.95,.98),max(sn*.95,snow*.5));
 C*=(mix(.46,1.,smoothstep(0.,1.,clamp(li*1.02,0.,1.)))*sha+min(max(li-1.,0.),.8)*.62*sha)*ao;C+=vec3(.012,.018,.028)*(1.-sha*clamp(li,0.,1.));C=mix(C*vec3(.80,.90,1.16),C,mix(.35,1.,sha*clamp(li,0.,1.)));C+=vec3(.008,.014,.026);o=vec4(alt(C),1);}`;
const load = (src: string) => new Promise<HTMLImageElement>((ok, no) => { const i = new Image(); i.onload = () => ok(i); i.onerror = no; i.src = src; });
export function program(cv: HTMLCanvasElement, FS: string, alpha: boolean) {
  const gl = cv.getContext('webgl2', { preserveDrawingBuffer: true, antialias: false, alpha, premultipliedAlpha: true }); if (!gl) return null; const p = gl.createProgram()!; const sh = (t: number, s: string) => { const x = gl.createShader(t)!; gl.shaderSource(x, s); gl.compileShader(x); if (!gl.getShaderParameter(x, gl.COMPILE_STATUS)) console.error(gl.getShaderInfoLog(x)); gl.attachShader(p, x); };
  sh(gl.VERTEX_SHADER, '#version 300 es\nvoid main(){gl_Position=vec4(vec2(gl_VertexID==1?3.:-1.,gl_VertexID==2?3.:-1.),0,1);}'); sh(gl.FRAGMENT_SHADER, FS); gl.linkProgram(p); if (!gl.getProgramParameter(p, gl.LINK_STATUS)) return null; gl.useProgram(p); return { gl, p, u: (n: string) => gl.getUniformLocation(p, n) };
}
export const mercY = (lat: number) => Math.log(Math.tan(Math.PI / 4 + lat * Math.PI / 360));
export function createRelief(ready: () => void) {
  const cv = document.createElement('canvas'), P = program(cv, FS, false); if (!P) return null; const { gl, u } = P, V = u('v'), S = u('s'); let ok = false;
  Promise.all([load(marble), load(topo)]).then(im => { im.forEach((m, i) => { gl.activeTexture(gl.TEXTURE0 + i); gl.bindTexture(gl.TEXTURE_2D, gl.createTexture()); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, m); gl.generateMipmap(gl.TEXTURE_2D); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.REPEAT); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE); }); gl.uniform1i(u('col'), 0); gl.uniform1i(u('ele'), 1);
    // Zufallsrichtungen als kleine Textur: viel schneller als sie für jeden Bildpunkt zu berechnen
    const rnd = new Uint8Array(256 * 256 * 4); let z = 12345; for (let i = 0; i < rnd.length; i += 4) { z = (Math.imul(z, 1664525) + 1013904223) >>> 0; const a = z / 4294967296 * 2 * Math.PI; rnd[i] = 127.5 + 127.5 * Math.cos(a); rnd[i + 1] = 127.5 + 127.5 * Math.sin(a); } gl.activeTexture(gl.TEXTURE2); gl.bindTexture(gl.TEXTURE_2D, gl.createTexture()); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA8, 256, 256, 0, gl.RGBA, gl.UNSIGNED_BYTE, rnd); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.NEAREST); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.NEAREST); gl.uniform1i(u('rnd'), 2); ok = true; ready(); }).catch(() => console.warn('Satellitenbild fehlt'));
  return (W: number, H: number, cx: number, cy: number, k: number, land: boolean) => { if (!ok) return null; if (cv.width !== W || cv.height !== H) { cv.width = W; cv.height = H; } gl.viewport(0, 0, W, H); gl.uniform4f(V, cx, mercY(cy), k, 0); gl.uniform3f(S, W, H, land ? 1 : 0); gl.drawArrays(gl.TRIANGLES, 0, 3); return cv; };
}
