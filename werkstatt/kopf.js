// Porträts der Kapitäne als Atelieraufnahmen: ein geformter Kopf aus weichen Grundkörpern, mit Fensterlicht abgetastet.
// Alle Gesichter sind frei erfunden und entstehen aus Zahlen, nicht aus Fotos.
import {ctx,canvas,prog,rt,finish} from './pt.js';import {rng} from '../src/studio/kit.js';import {CAPTAINS} from '../src/sim/data.ts';
const FS=`#version 300 es
precision highp float;precision highp int;uniform sampler2D tPrev;uniform vec2 res;uniform int frame,mode;uniform float A[40];out vec4 o;
#define WIDE A[0]
#define JAW A[1]
#define NOSE A[2]
#define NW A[3]
#define EYE A[4]
#define BROW A[5]
#define LIP A[6]
#define AGE A[7]
#define YAW A[8]
#define PIT A[9]
#define FRAU A[10]
#define BART A[11]
#define KAPPE A[12]
#define FETT A[13]
#define SEED A[14]
#define SMILE A[15]
#define HAAR A[16]
uniform vec3 cH,cS,cI,cB,cK;
float JIT;uint sd;float R(){sd=sd*747796405u+2891336453u;uint w=((sd>>((sd>>28u)+4u))^sd)*277803737u;return float((w>>22u)^w)/4294967296.;}
float h3(vec3 p){p=fract(p*vec3(.1031,.11369,.13787));p+=dot(p,p.yxz+19.19);return fract((p.x+p.y)*p.z);}
float n3(vec3 p){vec3 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(mix(h3(i),h3(i+vec3(1,0,0)),f.x),mix(h3(i+vec3(0,1,0)),h3(i+vec3(1,1,0)),f.x),f.y),mix(mix(h3(i+vec3(0,0,1)),h3(i+vec3(1,0,1)),f.x),mix(h3(i+vec3(0,1,1)),h3(i+1.),f.x),f.y),f.z);}
float el(vec3 p,vec3 r){float k=length(p/r),q=length(p/(r*r));return k*(k-1.)/max(q,1e-4);}
float sm(float a,float b,float k){float h=max(k-abs(a-b),0.)/k;return min(a,b)-h*h*k*.25;}
float sx(float a,float b,float k){return -sm(-a,-b,k);}
float cap(vec3 p,vec3 a,vec3 b,float r,float s){vec3 q=p-a,d=b-a;float h=clamp(dot(q,d)/dot(d,d),0.,1.);return length(q-d*h)-mix(r,s,h);}
float g1(float x,float m,float w){x=(x-m)/w;return exp(-x*x);}
mat2 ro(float a){float c=cos(a),s=sin(a);return mat2(c,s,-s,c);}
float skull(vec3 p){float c=el(p-vec3(0,.34,-.14),vec3(.73*WIDE,.70,.86));return c;}
float kopf(vec3 p){vec3 q=vec3(sqrt(p.x*p.x+.0004),p.yz);
 float d=skull(p);d=sm(d,el(p-vec3(0,-.22,.17),vec3(.535*WIDE,.68,.59)),.30);
 d=sm(d,el(q-vec3(.30*JAW,-.60,.12),vec3(.17,.23,.38)),.24);
 d=sm(d,el(p-vec3(0,-.875+.07*FRAU,.50),vec3(.19*JAW,.13,.15)),.24);
 d=sm(d,el(q-vec3(.35*WIDE,-.13,.46),vec3(.19,.14,.20)),.20);
 d=sm(d,el(q-vec3(.27,-.42,.44),vec3(.09+.05*FETT,.20,.13+.04*FETT)),.22);
 d=sm(d,cap(q,vec3(.10,.235,.735),vec3(.44,.255,.55),.075*BROW,.05*BROW),.14);
 d=sx(d,-(length((q-vec3(.275*EYE,.085,.86))*vec3(.85,1.1,1.))-.17),.16);
 // Nase
 float n=cap(p,vec3(0,.17,.735),vec3(0,-.17*NOSE,.90),.040,.058*NW);n=sm(n,el(p-vec3(0,-.235*NOSE,.925),vec3(.074*NW,.070,.080)),.07);n=sm(n,el(q-vec3(.090*NW,-.258*NOSE,.83),vec3(.050,.050,.085)),.055);n=sx(n,-el(q-vec3(.050*NW,-.318*NOSE,.875),vec3(.030,.026,.05)),.025);d=sm(d,n,.10);
 // Mund
 float my=-.545+(.04+.12*SMILE)*q.x-.006*cos(q.x*26.);float mw=.185+.03*SMILE;
 d=sm(d,el(p-vec3(0,-.53,.66),vec3(.24,.17,.12)),.16);
 float up=el(vec3(q.x,p.y-my-.030-.012*g1(q.x,.06,.05),p.z-.795+.55*q.x*q.x),vec3(mw,.021*LIP,.046)),lo=el(vec3(q.x,p.y-my+.045,p.z-.785+.6*q.x*q.x),vec3(mw*.80,.029*LIP,.048));d=sm(d,up,.035);d=sm(d,lo,.040);
 d=sx(d,-el(vec3(q.x,p.y-my,p.z-.85+.5*q.x*q.x),vec3(mw*.98,.008,.060)),.030);
 d+=.004*g1(q.x,mw+.02,.05)*g1(p.y,my-.01,.05)*step(.3,p.z);
 d+=.010*g1(q.x,.0,.022)*g1(p.y,-.42,.06)*step(.5,p.z);d+=.020*g1(p.y,-.695,.035)*g1(q.x,0.,.16)*step(.4,p.z);
 // Falten
 float fz=smoothstep(.2,.5,p.z);vec2 a=vec2(q.x-.125,p.y+.27),b=vec2(.15,-.30);float t=clamp(dot(a,b)/dot(b,b),0.,1.);float nl=length(a-b*t-vec2(.035*sin(t*3.14),0));d+=(.003+.017*AGE)*exp(-nl*nl/.0016)*sin(min(1.,t*1.2+.15)*3.14)*fz;
 d+=AGE*.0105*fz*smoothstep(.36,.46,p.y)*(1.-smoothstep(.66,.76,p.y))*pow(.5+.5*sin(p.y*62.+sin(p.x*5.+SEED)*.9),4.)*(1.-smoothstep(.3,.5,q.x));
 d+=AGE*.012*fz*g1(q.x,.045,.014)*g1(p.y,.26,.07);
 d+=AGE*.0085*fz*smoothstep(.43,.49,q.x)*(1.-smoothstep(.56,.62,q.x))*pow(.5+.5*sin((p.y-.06)*70.*(1.+q.x)+q.x*14.),3.)*g1(p.y,.05,.11);
 {float yb=p.y+.088+.5*(q.x-.275*EYE)*(q.x-.275*EYE)*-3.;d+=.009*(.25+AGE)*fz*exp(-yb*yb/.00022)*g1(q.x,.275*EYE,.10);}
 // Ohr
 vec3 e=q-vec3(.690*WIDE,-.03,-.09);e.xz=ro(-.35)*e.xz;float er=el(e,vec3(.045,.195,.125));er=sx(er,-el(e-vec3(.05,.025,.015),vec3(.045,.145,.085)),.03);d=sm(d,er,.05);
 // Hals
 d=sm(d,cap(p,vec3(0,-.66,-.16),vec3(0,-1.6,-.24),.385-.09*FRAU,.44-.10*FRAU),.18);return d;}
float lid(vec3 p){vec3 q=vec3(abs(p.x),p.yz)-vec3(.275*EYE,.075,.575);float s=length(q)-.158;float sl=-.012-.03*q.x+.9*q.x*q.x*-.6;float op=el(vec3(q.x,q.y-sl,q.z-.12),vec3(.120,.030-.006*AGE+.007*FRAU,.20));float d=sx(s,-op,.012);d=min(d,1e3);float fo=abs(q.y-.075-.02*q.x)-.004;d+=.007*exp(-fo*fo/.00016)*step(0.,q.z);return d;}
float strand(vec3 p,float f){vec3 w=p+.05*vec3(sin(p.y*7.+p.z*3.),0.,sin(p.y*6.+p.x*4.));return n3(vec3(w.x*f*.45,w.y*f*.05,w.z*f*.45))*.45+n3(vec3(w.x*f*1.5,w.y*f*.10,w.z*f*1.5))*.33+n3(vec3(w.x*f*4.,w.y*f*.2,w.z*f*4.))*.22;}
vec3 kamm(vec3 p){vec3 q=p-vec3(0,.28,-.05),a=vec3(0,.36,-.933);float l=dot(q,a);vec3 r=normalize(q-a*l+1e-4);return vec3(r.x,l*1.2,dot(r,vec3(0,.933,.36)))*.8;}
float haar(vec3 p){float d;vec3 q=vec3(abs(p.x),p.yz);if(FRAU>.5){d=el(p-vec3(0,.44,-.20),vec3(.85*WIDE,.76,.90));d=sm(d,el(q-vec3(.56*WIDE,.10,-.10),vec3(.25,.36,.42)),.2);float s=.56+.10*cos(p.x*4.+SEED)-.75*max(0.,q.x-.36);float hl=(p.z-.18)*.9+.0;float face=el(p-vec3(.03*sin(SEED),-.12,.95),vec3(.62*WIDE,.74,.84));d=sx(d,-face,.10);d=max(d,-(p.y+.34-.10*smoothstep(.2,-.4,p.z)));d=sm(d,el(p-vec3(0,1.02+.06*sin(SEED),-.42),vec3(.40,.28,.38)),.08);float w=sin(q.x*17.+p.y*7.+p.z*9.+n3(p*3.)*3.);d+=.012*w-.040*(strand(kamm(p),64.)-.5)+JIT*.030;return d;}
 d=el(p-vec3(0,.36,-.16),vec3(.765*WIDE,.735,.885));float hl=.60-.16*HAAR*g1(q.x,.36,.12)+.05*HAAR-.10*smoothstep(.1,.5,q.x);float fr=max(-(p.y-hl),(p.z-.16+(.6-p.y)*.1));float side=max(-(p.y-(-.02)),0.);d=sx(d,-max(-(p.y-hl)*.7+0.,-1.)*1.,.05);
 float cut=p.z>.0?hl-smoothstep(.40,.60,q.x)*.62*smoothstep(.62,.10,p.z):-.42;float c2=mix(-.42,hl-.62*smoothstep(.42,.62,q.x),smoothstep(-.12,.16,p.z))+.05*n3(p*vec3(26.,3.,26.));d=max(el(p-vec3(0,.36,-.16),vec3(.765*WIDE,.735,.885)),(c2-p.y)*.75);float part=g1(p.x,.26,.02)*step(.3,p.y);d+=.02*part;d*=.9;float sd2=smoothstep(.35,.62,q.x)*smoothstep(.75,.45,p.y);d-=.040*(strand(kamm(p),68.)-.40)-JIT*.028;return d;}
float bart(vec3 p){vec3 q=vec3(abs(p.x),p.yz);float d=1e3,f=strand(p+vec3(p.y*.10*sign(p.x),0,0),84.)-.45;if(BART>.5&&BART<3.5){float dr=.10*q.x+.55*q.x*q.x-(BART>1.5&&BART<2.5?1.9*pow(max(0.,q.x-.13),1.35):0.);d=el(vec3(q.x-.10,p.y+.435+dr*.6,p.z-.80+.75*q.x*q.x),vec3(.19+(BART>1.5&&BART<2.5?.07:0.),.058,.085));}
 if(BART>2.5){float k=el(p-vec3(0,-.66,.30),vec3(.555*JAW*WIDE,.46+(BART>3.5?.12:0.),.56));float m=el(vec3(p.x,p.y+.53,p.z-.86),vec3(.19,.060,.22));k=sx(k,-m,.05);k=max(k,(p.y+.30-.42*smoothstep(.36,.56,q.x)-.20*smoothstep(.12,.0,abs(q.x-.0))*0.)*.8);k=max(k,-(p.z+.02));k=sx(k,-el(p-vec3(0,-.13,.74),vec3(.40,.34,.44)),.06);d=min(d,k);d=sm(d,el(vec3(q.x-.10,p.y+.435+.10*q.x+.55*q.x*q.x,p.z-.80+.75*q.x*q.x),vec3(.19,.055,.08)),.03);}
 return d-.050*f+JIT*.045;}
float brau(vec3 p){vec3 q=vec3(abs(p.x),p.yz);float d=cap(q,vec3(.115,.232,.795),vec3(.42,.275-.02*FRAU,.655),.026-.012*FRAU,.011);return d-.022*(strand(vec3(p.y+p.x*.5*sign(p.x),p.x,p.z),90.)-.4)+JIT*.020;}
float muetze(vec3 p,out float m){vec3 q=p-vec3(0,.60,-.10);q.yz=ro(-.10)*q.yz;vec2 e=q.xz/vec2(.755*WIDE,.865);float r=length(e);float b=max((r-1.)*.78,abs(q.y-.02)-.125);m=6.;float w=1.+.13*smoothstep(.10,.32,q.y)-.05*smoothstep(.3,.42,q.y);float t=max((r-w-.012*sin(atan(e.y,e.x)*9.+q.y*8.)*smoothstep(.15,.3,q.y))*.72,abs(q.y-.26+.05*r*r-.07*q.z)-.135)-.03;if(t<b){b=t;m=7.;}
 float pip=length(vec2((r-w*1.018)*.8,q.y-.365+.05-.07*q.z))-.010;if(pip<b){b=pip;m=7.;}
 vec3 v=q-vec3(0,-.09,.62);float cA=q.z/max(.01,length(q.xz)),ou=1.+.34*smoothstep(.30,.95,cA);float vy=q.y+.085+.42*(r-1.)+.10*(1.-cA);float vs=max(max((r-ou)*.75,(.97-r)*.75),abs(vy)-.011);vs=max(vs,(.30-cA)*.6);if(vs*.75<b){b=vs*.75;m=8.;}
 float co=max(abs(length(e)-1.03)*.8-.016,abs(q.y+.085)-.022);co=max(co,-(q.z-.35));if(co<b){b=co;m=9.;}
 float an=min(length(q-vec3(0,.02,.915))-.052,cap(vec3(abs(q.x),q.yz),vec3(.05,.0,.905),vec3(.15,.045,.88),.024,.008));if(an<b){b=an;m=9.;}return b;}
float rumpf(vec3 p,out float m){vec3 q=vec3(abs(p.x),p.yz);m=10.;float d=el(p-vec3(0,-2.42,-.28),vec3(1.98-.36*FRAU,1.06,.80));d=sm(d,cap(q,vec3(.25,-1.35,-.27),vec3(1.55-.28*FRAU,-1.76,-.32),.25,.36),.32);d+=.012*sin(p.x*5.+p.y*9.)*n3(p*3.)-.004*n3(p*90.);
 float vv=abs(p.x)-.34*smoothstep(-2.75,-1.25,p.y)-.0;float open=max(vv,-(p.z-.05));
 float hem=sm(el(p-vec3(0,-2.38,-.25),vec3(1.2,.98,.72)),cap(p,vec3(0,-1.18,-.22),vec3(0,-1.6,-.22),.44-.08*FRAU,.52-.1*FRAU),.12);hem=max(hem,abs(p.x)-.50*smoothstep(-2.9,-1.3,p.y)-.03);d=sx(d,-open*.8,.02);
 vec3 r=p-vec3(0,-1.20,-.19);r.yz=ro(-.22)*r.yz;float kr=max(abs(length(r.xz*vec2(1.,1.02))-.475+.09*FRAU)-.022,abs(r.y-.02)-.105);kr=max(kr,mix(-1.,(.045-abs(p.x))*.7,step(0.,p.z)));if(hem<d){d=hem;m=11.;}if(kr<d){d=kr;m=11.;}
 float ti=el(p-vec3(0,-1.33,.33-.05*FRAU),vec3(.085,.075,.08));ti=sm(ti,el(p-vec3(0,-1.86,.45),vec3(.12,.54,.06)),.04);if(ti<d){d=ti;m=12.;}
 // Revers
 float rv=max(abs(d)-1.,-1.);vec2 lr=vec2(q.x-.34*smoothstep(-2.75,-1.25,p.y),p.y);float le=el(p-vec3(0,-2.42,-.28),vec3(2.035-.36*FRAU,1.115,.855));le=sm(le,cap(q,vec3(.25,-1.35,-.27),vec3(1.55-.28*FRAU,-1.76,-.32),.30,.40),.32);float lap=max(max(le,-(lr.x-.0)),max(lr.x-.20*smoothstep(-2.8,-2.0,p.y)-.05,-(p.z-.02)));lap=max(lap,-(length(vec2(lr.x-.27,p.y+1.72))-.055));if(lap<d){d=lap;m=10.;}
 for(int i=0;i<3;i++){vec3 b=vec3(.36,-2.10-.34*float(i),0.);float zz=-.28+.80*sqrt(max(0.,1.-pow((b.x)/1.98,2.)-pow((b.y+2.42)/1.06,2.)));float k=el(q-vec3(b.xy,zz+.02),vec3(.055,.055,.028));if(k<d){d=k;m=9.;}}
 return d;}
vec2 map(vec3 P){vec3 p=P;float hh=smoothstep(-1.75,-.75,p.y);p.y+=.75;p.xz=ro(YAW*hh)*p.xz;p.yz=ro(PIT*hh)*p.yz;p.y-=.75;float d=kopf(p),m=1.,x,k;x=lid(p);d=sm(d,x,.030);
 vec3 e=vec3(abs(p.x),p.yz)-vec3(.275*EYE,.075,.575);x=length(e)-.150;if(x<d){d=x;m=2.;}
 if(KAPPE<.5||FRAU>.5||p.y<.55){x=haar(p);if(KAPPE>.5)x=max(x,p.y-.62);if(x<d){d=x;m=3.;}}
 x=brau(p);if(x<d){d=x;m=5.;}if(BART>.5){x=bart(p);if(x<d){d=x;m=4.;}}if(KAPPE>.5){x=muetze(p,k);if(x<d){d=x;m=k;}}
 float bz=length(P-vec3(0,-2.2,-.2))-2.;if(bz<d){vec3 b=P;b.y-=.09;x=rumpf(b,k);if(x<d){d=x;m=k;}}return vec2(d,m);}
vec3 nor(vec3 p){vec2 e=vec2(.0016,-.0016);return normalize(e.xyy*map(p+e.xyy).x+e.yyx*map(p+e.yyx).x+e.yxy*map(p+e.yxy).x+e.xxx*map(p+e.xxx).x);}
vec2 trace(vec3 ro,vec3 rd,float tm){float t=.002,m=0.;for(int i=0;i<150;i++){vec2 h=map(ro+rd*t);if(h.x<.0006*(1.+t*.3)){m=h.y;return vec2(t,m);}t+=h.x*.72;if(t>tm)break;}return vec2(-1,0);}
vec3 bg(vec3 d){return vec3(.030,.028,.026);}
void basis(vec3 n,out vec3 t,out vec3 b){float s=n.z>=0.?1.:-1.,a=-1./(s+n.z),c=n.x*n.y*a;t=vec3(1.+s*n.x*n.x*a,s*c,-s*n.x);b=vec3(c,s+n.y*n.y*a,-n.y);}
void main(){sd=uint(gl_FragCoord.x)*1973u+uint(gl_FragCoord.y)*9277u+uint(frame)*26699u+7u;for(int i=0;i<3;i++)R();JIT=R();JIT*=JIT;vec2 q=(gl_FragCoord.xy-.5+vec2(R()+R(),R()+R())*.5+.25)/res*2.-1.;vec3 eye=vec3(.0,-.28,8.6),at=vec3(0,-.46,0);vec3 z=normalize(eye-at),x=normalize(cross(vec3(0,1,0),z)),y=cross(z,x);vec3 rd=normalize(x*q.x*.207*res.x/res.y+y*q.y*.207-z),ro=eye;vec3 fp=ro+rd*(7.85/dot(rd,-z));float a=6.283*R(),r=.085*sqrt(R());ro+=(x*cos(a)+y*sin(a))*r;rd=normalize(fp-ro);
 vec3 L=vec3(0),T=vec3(1),Al=vec3(1),N0=vec3(0);float dp=100.;
 for(int b=0;b<3;b++){vec2 h=trace(ro+rd*(b==0?5.5:0.),rd,b==0?6.5:5.);if(b==0&&h.x>0.)h.x+=5.5;if(h.x<0.){if(b==0){vec2 u=q;float v=.16+.30*exp(-dot(u-vec2(.25,.15),u-vec2(.25,.15))*1.1);v*=.86+.28*n3(vec3(u*2.4+SEED,1.))+.10*n3(vec3(u*7.+SEED,4.));L=vec3(1.,.93,.82)*v*.55;}else L+=T*bg(rd);break;}
  vec3 p=ro+rd*h.x,n=nor(p);vec3 lp=p;float hh=smoothstep(-1.75,-.75,p.y);lp.y+=.75;lp.xz=ro_(YAW*hh)*lp.xz;lp.yz=ro_(PIT*hh)*lp.yz;lp.y-=.75;vec3 lq=vec3(abs(lp.x),lp.yz);
  vec3 c=cS;float gl=.5,sp=.028,sss=0.;if(h.y<1.5){sss=1.;c*=.80+.26*n3(lp*6.)+.12*n3(lp*23.)+.12*n3(lp*70.);c*=1.-.35*smoothstep(.80,.92,n3(lp*31.+SEED))*smoothstep(.45,.75,n3(lp*4.));c=mix(c,c*vec3(1.10,.72,.66),.55*(g1(lq.x,.36,.17)*g1(lp.y,-.18,.17)+.8*g1(lp.x,0.,.10)*g1(lp.y,-.23,.09))+.35*step(.62,lq.x));float my=-.545+(.04+.12*SMILE)*lq.x;float lm=smoothstep(1.12,.80,length(vec2(lp.x/(.19+.03*SMILE),(lp.y-my+.008)/(.056*LIP))))*step(.5,lp.z);c=mix(c,vec3(.42,.13,.12)*(FRAU>.5?1.25:1.7),lm*(.72+.18*FRAU));if(FRAU<.5){float s=smoothstep(-.28,-.5,lp.y+.25*(1.-smoothstep(.2,.55,lq.x))*.4)*smoothstep(-1.02,-.85,lp.y)*step(-.1,lp.z);c=mix(c,c*vec3(.70,.68,.70),s*.45*(1.-lm));}c*=1.-.30*g1(lq.x,.275*EYE,.13)*g1(lp.y,-.03,.05)*(.4+AGE);c*=1.-.45*g1(length(lq-vec3(.275*EYE,.075,.575)),.158,.016)*smoothstep(.055,.03,abs(lp.y-.07))*.8;n=normalize(n+(vec3(n3(lp*75.),n3(lp*75.+9.),n3(lp*75.+17.))-.5)*.16+(vec3(n3(lp*160.),n3(lp*160.+9.),n3(lp*160.+17.))-.5)*.22);gl=.36+.22*n3(lp*9.);sp=.034;}
  else if(h.y<2.5){vec3 e=normalize(vec3(lp.x-sign(lp.x)*.275*EYE,lp.y-.075,lp.z-.575));vec2 g=vec2(e.x-A[17],e.y-.02);float rr=length(g);c=vec3(.40,.365,.33)*(1.-.35*smoothstep(.5,.9,abs(e.x)));float an=atan(g.y,g.x);vec3 ir=cI*(.65+.7*n3(vec3(an*9.,rr*10.,1.)));c=mix(ir,c,smoothstep(.50,.56,rr));c*=1.-.6*g1(rr,.485,.035);c=mix(vec3(.008),c,smoothstep(.19,.215,rr));c*=smoothstep(.075,.0,e.y*.15)*.35+.65;gl=.05;sp=.045;}
  else if(h.y<3.5||h.y<5.5&&h.y>3.5){c=h.y<3.5?cH:h.y>4.5?mix(cH,vec3(.03),.25):cB;float st=h.y<3.5?strand(kamm(lp),95.):strand(lp,130.);c*=.25+1.7*smoothstep(.30,.72,st);n=normalize(n+(vec3(strand(lp,150.),strand(lp+3.,120.)*.4,strand(lp+7.,150.))-vec3(.5,.2,.5))*.9);gl=.38;sp=.05;}
  else if(h.y<6.5){c=vec3(.012,.014,.02);gl=.8;sp=.02;n=normalize(n+(vec3(n3(lp*vec3(20,160,20)))-.5)*.2);}else if(h.y<7.5){c=cK;gl=.8;sp=.02;n=normalize(n+(vec3(n3(lp*130.),n3(lp*130.+5.),n3(lp*130.+9.))-.5)*.25);}else if(h.y<8.5){c=vec3(.01);gl=.12;sp=.05;}else if(h.y<9.5){c=vec3(.85,.55,.20);gl=.25;sp=.8;}
  else if(h.y<10.5){c=vec3(.022,.027,.040);gl=.85;sp=.02;n=normalize(n+(vec3(n3(p*120.),n3(p*120.+5.),n3(p*120.+9.))-.5)*.3);}else if(h.y<11.5){c=vec3(.78,.75,.68);gl=.8;sp=.02;n=normalize(n+(vec3(n3(p*vec3(60,8,60)))-.5)*.12);}else{c=vec3(.03,.032,.045)*(1.+.5*step(.5,fract((p.x+p.y)*9.)));gl=.35;sp=.04;}
  if(b==0){N0=n;dp=h.x;}vec3 v=-rd;
  // zwei Fenster und eine Aufhellung
  int k=int(R()*3.);vec3 P0=k==0?vec3(-4.2,2.5,4.2):k==1?vec3(4.6,1.4,-2.6):vec3(4.,.2,6.);vec3 U=k==0?vec3(1.,0,1.):k==1?vec3(.5,0,.8):vec3(1.4,0,-1.),W=vec3(0,k==0?1.5:1.5,0);vec3 C=(k==0?vec3(19.,17.4,15.4):k==1?vec3(5.,5.2,5.6):vec3(.9,.9,.95))*3.;vec3 s=P0+U*(R()*2.-1.)+W*(R()*2.-1.),d=s-p;float d2=dot(d,d);vec3 l=d/sqrt(d2);float cl=abs(dot(normalize(cross(U,W)),l));float ar=4.*length(cross(U,W));C*=ar*cl/d2;
  float nl=dot(n,l);vec3 df=vec3(max(nl,0.));if(sss>.5){df=vec3(max(0.,(nl+.30)/1.30),max(0.,(nl+.12)/1.12),max(0.,(nl+.06)/1.06));df*=df*vec3(.5)+vec3(.5);}
  if(max(df.x,nl)>0.){vec3 o2=p+n*.012;vec2 sh=trace(o2,l,4.5);float vis=sh.x<0.?1.:sss>.5&&sh.x<.10?.35:0.;if(vis>0.){vec3 H=normalize(l+v);float al=gl*gl,a2=al*al,nh=max(0.,dot(n,H)),de=nh*nh*(a2-1.)+1.;float F=sp+(1.-sp)*pow(1.-max(0.,dot(H,v)),5.);float D=a2/(3.1416*de*de)/(4.*max(.15,dot(n,v)));vec3 sc=h.y>8.5&&h.y<9.5?c:vec3(1);L+=T*C*vis*((h.y>8.5&&h.y<9.5?vec3(0):c*df/3.1416)+sc*min(F*D,6.)*max(nl,0.));}}
  if(h.y>8.5&&h.y<9.5||h.y<2.5&&h.y>1.5&&R()<.06){vec3 rr2=reflect(rd,n);if(h.y>8.5)T*=c;ro=p+n*.01;rd=rr2;continue;}
  T*=c;float a3=6.283*R(),r3=R();vec3 t2,b2;basis(n,t2,b2);rd=normalize(t2*cos(a3)*sqrt(r3)+b2*sin(a3)*sqrt(r3)+n*sqrt(1.-r3));ro=p+n*.012;}
 if(any(isnan(L)))L=vec3(0);L=min(L,vec3(12));if(mode==1){o=vec4(1);return;}if(mode==2){o=vec4(N0*.5+.5,dp);return;}vec4 pr=texelFetch(tPrev,ivec2(gl_FragCoord.xy),0);o=vec4(frame==0?L:pr.rgb+L,1);}`.replaceAll('ro_(','rotm(').replace('mat2 ro(float a)','mat2 rotm(float a)').replace(/=ro\(/g,'=rotm(');
async function kopf(a,o){const g=ctx(),{w,h}=o,cv=canvas();cv.width=w;cv.height=h;const P=prog('kopf',FS);let x=rt(w,h),y=rt(w,h);const al=rt(w,h),no=rt(w,h);const draw=(m,f,s,d)=>{g.useProgram(P.p);g.bindFramebuffer(g.FRAMEBUFFER,d.f);g.viewport(0,0,w,h);g.activeTexture(g.TEXTURE0);g.bindTexture(g.TEXTURE_2D,s.t);g.uniform1i(P.u('tPrev'),0);g.uniform2f(P.u('res'),w,h);g.uniform1i(P.u('frame'),f);g.uniform1i(P.u('mode'),m);g.uniform1fv(P.u('A[0]'),new Float32Array([...a.a,...Array(40).fill(0)].slice(0,40)));for(const[n,c]of[['cH',a.haar],['cS',a.haut],['cI',a.iris],['cB',a.bart],['cK',a.kappe]])g.uniform3f(P.u(n),...c);g.drawArrays(g.TRIANGLES,0,3)};
 const t=performance.now();const wait=()=>new Promise(r=>{const s=g.fenceSync(g.SYNC_GPU_COMMANDS_COMPLETE,0);g.flush();const f=()=>g.clientWaitSync(s,0,0)===g.TIMEOUT_EXPIRED?setTimeout(f,4):r();f()});let n=0;for(;n<o.spp&&performance.now()-t<o.time;n++){draw(0,n,x,y);[x,y]=[y,x];if(n%4===3)await wait()}draw(1,0,y,al);draw(2,0,y,no);await finish(x.t,al.t,no.t,{...o,spp:n});for(const q of[x,y,al,no]){g.deleteTexture(q.t);g.deleteFramebuffer(q.f)}return{spp:n,ms:Math.round(performance.now()-t)}}
const FRAUEN=new Set(['Clara','Friederike','Hanna','Johanna','Luise','Nora','Paula','Rosa','Therese','Viktoria','Yvonne','Elsa']);
const HF=[[.035,.022,.014],[.09,.05,.025],[.16,.09,.045],[.02,.016,.014],[.26,.16,.08],[.17,.06,.025]],GR=[[.30,.29,.28],[.46,.45,.43],[.20,.19,.18]],IR=[[.10,.16,.24],[.09,.05,.025],[.09,.13,.08],[.16,.20,.24]],HT=[[.58,.36,.26],[.62,.41,.31],[.50,.30,.20],[.60,.38,.29]];
export const person=(i,alt)=>{const v=CAPTAINS[i].split(' ')[0],r=rng(i*733+91),f=FRAUEN.has(v),u=(a,b)=>a+(b-a)*r();const hf=HF[r()*6|0],gr=GR[r()*3|0],mix=alt?u(.6,1):0,haar=hf.map((c,j)=>c*(1-mix)+gr[j]*mix),bt=f?0:[4,1,2,3,1,2,4,1,3,2][i%10],kp=(f?(i%12===5?0:1):(i%7===3?0:1));
 return{a:[u(1.0,1.11)*(f?.95:1),u(.86,1.12)*(f?.68:1),u(.92,1.14)*(f?.93:1),u(.9,1.28)*(f?.84:1),u(.95,1.08)*(f?1.03:1),u(.85,1.25)*(f?.62:1),u(.8,1.2)*(f?1.4:1),alt?u(.75,1.15):u(.08,.3),u(-.42,.36),u(-.05,.07),f?1:0,bt,kp,u(0,.8)*(alt?1.1:.6),u(0,9),u(-.1,.6),u(.2,1),u(-.16,.16)],haar,bart:haar.map(c=>c*(alt?1.15:1.1)),haut:HT[r()*4|0],iris:IR[r()*4|0],kappe:i%3===1?[.62,.60,.55]:[.018,.023,.036]}};
export const KOEPFE=Object.fromEntries(CAPTAINS.flatMap((_,i)=>[0,1].map(alt=>[`kopf_${i}_${alt}`,()=>({run:o=>kopf(person(i,alt),o),o:{w:400,h:480,spp:420,time:14000,expo:1.75,vig:.6,grain:.034,sepia:.92,warm:.4,denoise:.05,q:.84}})])));
