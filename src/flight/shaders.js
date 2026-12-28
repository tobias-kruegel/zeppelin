// Alle GLSL-Teile: Atmosphäre, Gelände, Wolken, Bildaufbau
export const VS=`out vec2 uv0;void main(){uv0=uv;gl_Position=vec4(position.xy,0.,1.);}`;

const ATMO=`
const float RE=6371e3,RA=6431e3;const vec3 BR=vec3(5.8e-6,13.5e-6,33.1e-6);const float BM=6e-6;
vec2 sph(vec3 o,vec3 d,float r){float b=dot(o,d),c=dot(o,o)-r*r,h=b*b-c;if(h<0.)return vec2(1e9,-1e9);h=sqrt(h);return vec2(-b-h,-b+h);}
vec2 od(vec3 p,vec3 d){float l=sph(p,d,RA).y/6.;vec2 s=vec2(0);for(int i=0;i<6;i++){float h=max(length(p+d*l*(float(i)+.5))-RE,0.);s+=exp(-h/vec2(8000.,1300.))*l;}return s;}
vec3 ext(vec2 o){return exp(-(BR*o.x+BM*1.1*o.y+vec3(.65e-6,1.88e-6,.085e-6)*o.x*.9));}
vec3 scatter(vec3 rd,vec3 sd){vec3 o=vec3(0,RE+900.,0);float L=sph(o,rd,RA).y;float mu=dot(rd,sd);
 float pr=.0597*(1.+mu*mu),g=.78,pm=.1194*((1.-g*g)*(1.+mu*mu))/((2.+g*g)*pow(1.+g*g-2.*g*mu,1.5));
 vec2 a=vec2(0);vec3 R=vec3(0),M=vec3(0);float pt=0.;const int N=24;
 for(int i=0;i<N;i++){float t=L*pow((float(i)+1.)/float(N),2.2),dt=t-pt;vec3 p=o+rd*(pt+dt*.5);pt=t;float h=max(length(p)-RE,0.);vec2 dn=exp(-h/vec2(8000.,1300.))*dt;a+=dn;
  float sh=smoothstep(-.12,.02,dot(normalize(p),sd));vec3 e=ext(a+od(p,sd))*sh;R+=e*dn.x;M+=e*dn.y;}
 vec3 ms=(BR*a.x*.018+BM*a.y*.018)*exp(-(BR*a.x+BM*a.y)*.35)*smoothstep(-.15,.35,sd.y);
 return 21.*(R*BR*pr+M*BM*pm+ms);}
`;
// Himmel als kleine Rundum-Textur (wird nur bei neuer Uhrzeit berechnet)
export const SKY=`precision highp float;in vec2 uv0;out vec4 o;uniform vec3 sun;uniform float storm;${ATMO}
void main(){float a=(uv0.x-.5)*6.2831853,e=(uv0.y-.5)*3.14159265;vec3 d=vec3(cos(e)*cos(a),sin(e),cos(e)*sin(a));
 vec3 h=normalize(vec3(d.x,max(d.y,.004),d.z));vec3 c=scatter(h,sun);c*=mix(vec3(1),vec3(.80,1.05,1.07),smoothstep(-.02,.35,d.y)*smoothstep(-.02,.2,sun.y));
 float up=max(d.y,0.);vec3 g=vec3(dot(c,vec3(.25,.5,.25)));vec3 st=mix(vec3(.62,.72,.8),vec3(.30,.36,.42),smoothstep(0.,.5,up))*(.05+.32*max(sun.y,0.));
 c=mix(c,st+g*.10,storm*.93);
 if(d.y<0.){float k=smoothstep(0.,-.35,d.y);vec3 gr=vec3(.135,.130,.088)*(.25+2.6*max(sun.y,0.))*(1.-.75*storm);c=mix(c,gr+c*.12,k);}
 o=vec4(c,1);}`;

export const SKYS=`uniform sampler2D sky;vec3 skyAt(vec3 d){return textureLod(sky,vec2(atan(d.z,d.x)/6.2831853+.5,asin(clamp(d.y,-1.,1.))/3.14159265+.5),0.).rgb;}
vec3 hor(vec3 d){return skyAt(normalize(vec3(d.x,clamp(d.y,.012,1.),d.z)));}`;

// Höhenkarte, kachelbar, 65,536 km
export const HEIGHT=`precision highp float;in vec2 uv0;out vec4 o;uniform float texel,mode;
float h21(vec2 p){p=fract(p*vec2(.1031,.1030));p+=dot(p,p.yx+33.33);return fract((p.x+p.y)*p.x*7.13);}
vec3 nd(vec2 p,float per,float s){vec2 i=floor(p),f=p-i;vec2 u=f*f*f*(f*(f*6.-15.)+10.),du=30.*f*f*(f*(f-2.)+1.);
#define H(a) h21(mod(i+a,per)+s*17.3)
 float a=H(vec2(0,0)),b=H(vec2(1,0)),c=H(vec2(0,1)),d=H(vec2(1,1));
 return vec3(a+(b-a)*u.x+(c-a)*u.y+(a-b-c+d)*u.x*u.y,du*(vec2(b-a,c-a)+(a-b-c+d)*u.yx));}
float fb(vec2 p,float per,float s){float a=0.,w=.5;for(int i=0;i<5;i++){a+=w*nd(p*per,per,s+float(i)).x;per*=2.;w*=.5;}return a;}
float ero(vec2 p,float per,float s){float a=0.,w=.5;vec2 d=vec2(0);for(int i=0;i<10;i++){vec3 n=nd(p*per,per,s+float(i));d+=n.yz*(i<1?1.:.72);a+=w*n.x/(1.+dot(d,d)*.85);per*=2.;w*=.5;}return a;}
float rid(vec2 p,float per,float s){float a=0.,w=.5,pr=1.;for(int i=0;i<9;i++){float n=1.-abs(nd(p*per,per,s+float(i)).x*2.-1.);n*=n;a+=w*n*pr;pr=mix(1.,n,.85);per*=2.;w*=.52;}return a;}
float hgt(vec2 p){if(mode>1.5&&mode<2.5)return -60.;float w=fb(p,5.,3.)-.48;vec2 q=p-.5;q.x+=w*.12;q.y+=.35*(fb(p,7.,9.)-.48)*.35;
 float lake=1.-smoothstep(.55,1.05,length(q*vec2(1./.30,1./.075)));
 float m=smoothstep(.12,.36,p.y-.5+w*.22)*(1.-smoothstep(.40,.5,p.y-.5));m=max(m,smoothstep(.42,.5,abs(p.y-.5))*.55*step(p.y,.5));m*=mode>.5?.0:1.;
 float r=ero(p,18.,1.);float low=40.+260.*pow(fb(p,14.,5.),2.2)+90.*(fb(p,60.,7.)-.4);low+=420.*smoothstep(.10,.26,p.y-.5+w*.15)*fb(p,22.,8.);
 if(mode>2.5&&mode<3.5)low=14.+low*.26;if(mode>3.5){float c=sin(6.2831853*(p.y-.25))+w*1.9+(fb(p,24.,13.)-.48)*.55;return mix(-60.,low*(.18+.9*smoothstep(0.,.5,c)),smoothstep(-.035,.012,c));}
 float rg=rid(p,16.,31.);float H=mix(low,250.+(r*.42+rg*.46)*4700.*(.62+.75*fb(p,9.,11.)),m);
 return mix(H,-60.,smoothstep(.0,1.,lake*1.35));}
void main(){float e=texel;float h=hgt(uv0),x=hgt(fract(uv0+vec2(e,0))),z=hgt(fract(uv0+vec2(0,e)));float L=65536.*e;vec3 n=normalize(vec3(h-x,L,h-z));o=vec4(h,n.x,n.z,fb(uv0,40.,21.));}`;

export const CLOUD=`uniform highp sampler3D N;uniform float cover,cLo,cHi,time,storm;uniform vec4 cells[4];
float rm(float v,float a,float b){return clamp((v-a)/(b-a),0.,1.);}
float covAt(vec2 x){vec2 q=x+vec2(9.,4.)*time;float a=texture(N,vec3(q/15500.,.13)).b,b=texture(N,vec3(q.yx/41000.,.61)).b;float c=clamp((a*.62+b*.5-.56)*2.6+cover,0.,1.);for(int i=0;i<4;i++){vec4 z=cells[i];if(z.w>0.){float d=length(x-z.xy)/z.z;if(d<1.5)c=max(c,smoothstep(1.45,.55,d+(a-.5)*.5)*z.w);}}return c;}
float dens(vec3 p,bool fine){float h=(p.y-cLo)/(cHi-cLo);if(h<0.||h>1.)return 0.;float c=covAt(p.xz);if(c<.02)return 0.;
 vec3 q=p+vec3(9.,0.,4.)*time;float b=texture(N,q/3400.).r;
 float top=mix(.22,1.,smoothstep(.25,.95,c));float g=smoothstep(0.,.09,h)*(1.-smoothstep(top*.45,top,h));
 float d=rm(b*g,1.-c*.92,1.)*c;if(d<=0.)return 0.;
 if(fine){vec3 cu=(texture(N,q/1900.+.17).rgb-.5)*150.;vec3 w=(q+cu*(1.-h))/760.;float e=texture(N,w).g;float e2=texture(N,(q+cu*.4)/205.+.3).g,e3=texture(N,q/63.).g;float k=mix(1.-e,e,smoothstep(.0,.16,h));d=rm(d,(k*.36+(1.-e2)*.17+(1.-e3)*.075)*(1.-d*.72),1.);d=smoothstep(0.,.42,d)*mix(d,1.,.35);}
 return d*mix(.8,1.6,h);}
`;
// Flugfeld: Gelände wird um lich herum eingeebnet
export const EBEN=`uniform float lichY;float eben(vec2 p,float h){if(lichY<=0.)return h;vec2 q=abs(p-lich.xy)-lich.zw*vec2(.62,1.);float d=length(max(q,0.));return mix(lichY,h,smoothstep(150.,430.,d));}`;
export const TER_V=`uniform sampler2D ht;uniform vec4 lich;out vec3 wp;${EBEN}
void main(){vec3 p=position;p.xz+=modelMatrix[3].xz;float h=textureLod(ht,p.xz/65536.+.5,0.).r;float r=length(p.xz-cameraPosition.xz);p.y=max(eben(p.xz,h),0.);p.y-=r*r/12742000.;wp=vec3(p.x,p.y,p.z);gl_Position=projectionMatrix*viewMatrix*vec4(p,1);}`;
// Gemeinsame Regeln für Wald, Orte und Straßen (Boden und Bäume müssen zusammenpassen)
export const LAND=`uniform highp sampler3D N;uniform sampler2D tw;uniform vec4 cityP,bio,lich,gleis;
float bahn(vec2 p){return dot(gleis.zw,gleis.zw)<.5?1e4:abs(dot(p-gleis.xy,vec2(-gleis.w,gleis.z)));} // Bahnstrecke: Punkt, Richtung
 // bio: Wüste, Savanne, Schnee, Tropen; lich: baumfreies Feld (Mitte, halbe Maße)
float holz(vec2 p){vec2 q=abs(p-lich.xy)-lich.zw;return (lich.z>0.?smoothstep(-14.,14.,max(q.x,q.y)):1.)*smoothstep(17.,24.,bahn(p));}
vec3 nrm(vec4 H){return vec3(H.y,sqrt(max(1.-H.y*H.y-H.z*H.z,.01)),H.z);}
float forest(vec2 p,vec4 H,vec3 n){float a=textureLod(N,vec3(p/1300.,.31),0.).b,b=textureLod(N,vec3(p/310.,.66),0.).b;return smoothstep(.50,.56,H.w*.55+a*.42+b*.13+(1.-n.y)*1.3+smoothstep(350.,900.,H.x)*.22-.02+bio.w*.10-bio.y*.10)*(1.-bio.x)*holz(p);}
vec4 tc(vec2 i){return texelFetch(tw,ivec2(mod(i+16.,32.)),0);}
// Abstand zum Ortskern, geteilt durch die Ortsgröße
float townAt(vec2 p){vec2 q=p/2048.,i=floor(q);float m=9.;for(int y=-1;y<=1;y++)for(int x=-1;x<=1;x++){vec2 g=i+vec2(x,y);vec4 t=tc(g);if(t.z>0.)m=min(m,length((g+t.xy-q)*2048.)/(110.+300.*t.z));}return m;}`;
export const SHADE=`uniform vec3 shP,shD;uniform vec2 shS;uniform highp sampler2D lsT;uniform mat4 lsM;uniform float lsOn;
// Schatten von Bäumen und Häusern aus einer eigenen Karte, am Rand auslaufend
float landSh(vec3 p){if(lsOn<.5)return 1.;vec3 q=(lsM*vec4(p,1.)).xyz*.5+.5;vec2 e=abs(q.xy-.5);float m=max(e.x,e.y);if(m>.5||q.z>1.)return 1.;float s=0.;vec2 px=1.15/vec2(textureSize(lsT,0));for(int y=-1;y<=1;y++)for(int x=-1;x<=1;x++)s+=step(q.z-.00012,textureLod(lsT,q.xy+vec2(x,y)*px,0.).r);return mix(s/9.,1.,smoothstep(.40,.5,m));}
float cloudSh(vec3 p){vec3 cp=p+sun*((mix(cLo,cHi,.3)-p.y)/max(sun.y,.06));float cv=covAt(cp.xz);float cb=textureLod(N,(cp+vec3(9.,0.,4.)*time)/3400.,0.).r;return mix(1.-.84*smoothstep(.0,.2,rm(cb,1.-cv*.92,1.)*cv),.12,storm*.8);}
// Schatten des Luftschiffs als gestrecktes Ellipsoid
float shipSh(vec3 p){vec3 r=p-shP;float a=dot(r,shD),b=dot(sun,shD);vec3 u=vec3(0),v=vec3(0);u=(r-shD*a)/shS.x;v=(sun-shD*b)/shS.x;vec4 O=vec4(u,a/shS.y),S=vec4(v,b/shS.y);float t=-dot(O,S)/dot(S,S);if(t<0.)return 1.;float d=length(O+S*t),k=.04+t*.0047/shS.x;return smoothstep(1.-k,1.+k,d);}`;
export const TER_F=`precision highp float;in vec3 wp;uniform float lichY;uniform vec4 platz;out vec4 o;uniform sampler2D ht;uniform vec3 sun,sunC,amb,fireP;uniform float fireI;${SKYS}${CLOUD}${LAND.replace('uniform highp sampler3D N;','')}${SHADE}
float h12(vec2 p){vec3 q=fract(vec3(p.xyx)*.1031);q+=dot(q,q.yzx+33.33);return fract((q.x+q.y)*q.z);}
vec3 vor(vec2 p){vec2 i=floor(p),f=fract(p);float a=9.,b=9.;vec2 id=i;for(int y=-1;y<=1;y++)for(int x=-1;x<=1;x++){vec2 g=vec2(x,y);vec2 r=g+vec2(h12(i+g),h12(i+g+71.))*.8+.1-f;float d=max(abs(r.x*1.1+r.y*.25),abs(r.y-r.x*.2));if(d<a){b=a;a=d;id=i+g;}else if(d<b)b=d;}return vec3(b-a,h12(id+5.),h12(id+13.));}
float seg(vec2 p,vec2 a,vec2 b){vec2 d=b-a;return length(p-a-d*clamp(dot(p-a,d)/dot(d,d),0.,1.));}
float road(vec2 p){vec2 i=floor(p/2048.);float m=1e4;for(int y=-1;y<=1;y++)for(int x=-1;x<=1;x++){vec2 g=i+vec2(x,y);vec4 t=tc(g);vec2 A=(g+t.xy)*2048.;vec4 u=tc(g+vec2(1,0));m=min(m,seg(p,A,(g+vec2(1,0)+u.xy)*2048.));if(t.w>.35){u=tc(g+vec2(0,1));m=min(m,seg(p,A,(g+vec2(0,1)+u.xy)*2048.));}}return m;}
float wv(vec2 p,vec2 d,float s,float v,float z){vec2 q=vec2(dot(p,d),dot(p,vec2(-d.y,d.x))*.55);return texture(N,vec3((q+vec2(time*v,0.))/s,z)).b;}
float sea(vec2 p,float ze,vec4 A){float h=0.;h+=A.x*wv(p,vec2(.93,.37),19.,1.6,ze*7.+time*.021);h+=A.x*.8*wv(p,vec2(.62,.78),34.,2.1,ze*5.+.3+time*.013);h+=A.y*wv(p,vec2(.99,.12),83.,3.2,ze*3.+.6);h+=A.z*wv(p,vec2(.80,-.60),240.,5.,ze*2.+.1);return h;}
void main(){vec3 V=wp-cameraPosition;float dist=length(V);V/=dist;vec4 H=texture(ht,wp.xz/65536.+.5);vec3 n=nrm(H);
 float cs=cloudSh(wp)*shipSh(wp)*(H.x>0.?landSh(wp+vec3(0,.35,0)):1.);
 float sh=1.;{float t=90.;float y=max(H.x,0.);for(int i=0;i<14;i++){vec3 q=vec3(wp.x,y,wp.z)+sun*t;float g=textureLod(ht,q.xz/65536.+.5,.5).r;sh=min(sh,1.+(q.y-g)/(t*.03+10.));t*=1.40;}sh=clamp(sh,0.,1.);}
 vec3 c;
 if(H.x<0.){
  vec2 w=wp.xz;float ze=texture(N,vec3(w/5300.,.9)).b;float gu=smoothstep(.25,.75,texture(N,vec3(w.yx/2700.+time*.0006,.3)).b);float wi=mix(.45,1.,gu)*(1.+storm*1.1);
  float px=dist*.0011/max(.12,-V.y);vec4 A=vec4(.95*smoothstep(6.,1.,px),2.5*smoothstep(26.,5.,px),3.6*smoothstep(70.,16.,px),0.)*wi;float e=max(.7,px*.7);
  float h0=sea(w,ze,A);vec2 s=vec2(sea(w+vec2(e,0),ze,A)-h0,sea(w+vec2(0,e),ze,A)-h0)/e;
  vec3 m=normalize(vec3(-s.x,1.,-s.y));vec3 R=reflect(V,m);R.y=abs(R.y)+.004;R=normalize(R);float nv=max(dot(-V,m),0.);float F=.02+.98*pow(1.-nv,5.);F=min(F,.72);
  // Himmel und Wolken im Spiegelbild
  vec3 rc=hor(normalize(R+vec3(0,.03,0)));vec3 q=wp+R*((mix(cLo,cHi,.22)-wp.y)/max(R.y,.03));float cv=covAt(q.xz);float cd=smoothstep(.02,.3,rm(textureLod(N,(q+vec3(9.,0.,4.)*time)/3400.,0.).r,1.-cv*.92,1.)*cv)*smoothstep(.03,.14,R.y);rc=mix(rc,(sunC*.13+amb*.8)*mix(1.,.45,storm),cd*.85);
  float lost=clamp(1.-(A.x/.95+A.y/2.5+A.z/3.6)/(3.*wi),0.,1.);float ro=mix(.13,.30,lost)*mix(.8,1.15,gu);vec3 L=normalize(sun-V);float a2=ro*ro;a2*=a2;float nh=max(dot(m,L),0.);float D=a2/(3.1416*pow(nh*nh*(a2-1.)+1.,2.));float lf=.02+.98*pow(1.-max(dot(L,-V),0.),5.);
  float sl=smoothstep(-58.,-3.,H.x);vec3 deep=mix(vec3(.004,.020,.028),vec3(.022,.072,.066),sl*sl);
  c=deep*(amb*1.3+sunC*max(sun.y,0.)*cs*sh)*(1.-F)+rc*F+sunC*cs*sh*min(D*lf*.8/max(4.*nv,.25),22.)*max(sun.y+.05,0.)*3.;
  float fo=smoothstep(.70,.86,texture(N,vec3(w/61.,.4+time*.02)).g*.6+texture(N,vec3(w/19.,.1)).g*.4+storm*.13)*storm*smoothstep(4500.,300.,dist);c=mix(c,(amb+sunC*cs)*.55,fo*.6);
  float rim=smoothstep(-5.,-.3,H.x+texture(N,vec3(w/23.,.6)).b*3.-1.5);c=mix(c,vec3(.34,.31,.24)*(sunC*cs*sh*max(sun.y,0.)+amb),rim*.55);
 }else{
  float hgt=H.x;vec2 p=wp.xz;vec3 P=vec3(p.x,hgt,p.y);float n1=texture(N,vec3(p/1300.,.31)).b,n2=texture(N,vec3(p/170.,.77)).g,n3=texture(N,vec3(p/31.,.52)).g;float nf=exp(-dist*.00016),nn=exp(-dist*.0007);
  float sl=1.-n.y;
  vec3 v=vor(p/640.+vec2(n1,n2*.12)*.45);float an=floor(v.y*8.)*.785+(v.z-.5)*.5;vec2 fq=vec2(dot(p,vec2(cos(an),sin(an))),dot(p,vec2(-sin(an),cos(an))));fq.x+=9.*sin(fq.y*.011+v.y*9.);float sw=mix(30.,78.,v.z),sr=floor(fq.x/sw),sl0=mix(170.,430.,h12(vec2(sr,v.y*91.))),sy=fq.y/sl0+h12(vec2(sr*1.7,v.z*57.)),kk=h12(vec2(sr,floor(sy))+v.yz*61.),k2=h12(vec2(floor(sy)*3.1,sr)+v.zy*23.);vec3 A=mix(vec3(.058,.088,.024),vec3(.100,.118,.036),k2);A=mix(A,vec3(.036,.066,.017),step(.34,kk)*step(kk,.46));A=mix(A,mix(vec3(.205,.170,.088),vec3(.262,.212,.112),k2),step(.58,kk)*step(kk,.78));A=mix(A,vec3(.150,.140,.058),step(.78,kk)*step(kk,.87));A=mix(A,mix(vec3(.082,.063,.034),vec3(.110,.087,.049),k2),step(.87,kk));A=mix(A,mix(vec3(.055,.086,.023),vec3(.082,.102,.031),n1),step(.70,h12(v.yz*17.)));
  float rc=fq.x;{vec2 fe=vec2(abs(fract(fq.x/sw)-.5)*sw,abs(fract(sy)-.5)*sl0);float ed=min(sw*.5-fe.x,sl0*.5-fe.y);A*=mix(1.,mix(.62,1.,smoothstep(.4,2.2,ed)),exp(-dist*.0010));}float row=sin(rc*.9)*.5+.5,lane=smoothstep(.93,1.,sin(rc*.21));A*=mix(1.,.88+.20*row,exp(-dist*.0022));A=mix(A,A*.80,lane*nf*.45);A*=.74+.52*mix(.5,n2,nf);A*=.90+.2*texture(N,vec3(p/47.,.15)).b;
  vec3 hed=vec3(.030,.048,.017);{float hb=smoothstep(.42,.56,texture(N,vec3(p/210.,.83)).b),hw=.007+.006*n2;A=mix(A,mix(hed,A,.15),smoothstep(hw+.004,hw-.002,v.x)*mix(.25,.95,hb));A=mix(A,vec3(.21,.185,.135),smoothstep(.0035,.0,abs(v.x-.022))*(1.-hb)*.7);}
  // Nah am Boden: Halme, Büschel und Erde
  {float g1=texture(N,vec3(p/6.3,.41)).g,g2=texture(N,vec3(p.yx/1.7,.12)).g,g3=texture(N,vec3(p/23.,.66)).b;float w1=exp(-dist*.0035),w2=exp(-dist*.012);A*=mix(1.,.50+1.0*g1,w1*.8)*mix(1.,.45+1.1*g2,w2*.8);A=mix(A,A*vec3(1.30,1.10,.80),smoothstep(.5,.75,g3)*.45*w1);}
  A=mix(A,mix(vec3(.275,.235,.085),vec3(.185,.158,.052),n1)*(.7+.6*mix(.5,n2,nf)),bio.y*.88);A=mix(A,mix(vec3(.55,.435,.215),vec3(.455,.335,.150),smoothstep(.35,.65,n1))*(.84+.32*mix(.5,n2,nf))*(1.-.10*nf*(.5+.5*sin(dot(p,vec2(.060,.034))+n1*26.))),bio.x);A*=mix(vec3(1),vec3(.66,1.02,.66),bio.w);
  float t=townAt(p);float rd=road(p+(vec2(n1,texture(N,vec3(p/1300.,.7)).b)-.5)*110.*smoothstep(.9,2.2,t));
  float fo=forest(p,H,n)*smoothstep(.65,.95,t);float n4=texture(N,vec3(p.yx/13.,.23)).g,n5=texture(N,vec3(p/67.,.41)).g;
  vec3 W=mix(vec3(.026,.048,.018),vec3(.098,.126,.040),mix(.42,n4,nn)*.55+n5*.35*nf+(n1-.5)*.6);W*=mix(1.,.62,exp(-dist*.0011));A=mix(A,W,fo);
  float tw1=smoothstep(1.02,.55,t);vec3 gd=mix(vec3(.10,.125,.05),vec3(.27,.245,.20),smoothstep(.45,.62,texture(N,vec3(p/41.,.9)).g));gd=mix(gd,A*1.15,bio.y*.55+bio.x*.8);A=mix(A,gd,tw1*.8);
  if(cityP.w>0.){vec2 cq=p-cityP.xy;float cc=cos(cityP.z),cs=sin(cityP.z);cq=vec2(cq.x*cc+cq.y*cs,cq.y*cc-cq.x*cs);float ce=smoothstep(1.06,.80,length(cq*vec2(1.,1.33))/cityP.w+(n2-.5)*.25);if(ce>0.){ // Pflaster, Höfe mit Gärten, Straßenraster
   float yn=texture(N,vec3(p/58.,.37)).g;vec3 pv=mix(vec3(.150,.138,.120),vec3(.215,.200,.176),n3);pv=mix(pv,vec3(.066,.086,.036),smoothstep(.50,.60,yn)*.85);vec2 sg=vec2(abs(mod(cq.x-84.+52.5,105.)-52.5),abs(mod(cq.y-105.+63.,126.)-63.));float sd=min(sg.x,sg.y),fw=max(1.,dist*.0012);float st0=smoothstep(6.5+fw,6.5-fw,sd),fp=smoothstep(9.+fw,9.-fw,sd);pv=mix(pv,vec3(.29,.275,.245),fp);pv=mix(pv,vec3(.175,.168,.158)*(.88+.24*n3),st0);A=mix(A,pv,ce);}}
  float wd=max(3.4,dist*.0011);float rr=smoothstep(wd+1.4,wd-.6,rd)*min(1.,5./wd)*smoothstep(.30,.12,sl);A=mix(A,vec3(.36,.335,.29),rr*.85*(1.-bio.x*.8));
  {float bd=bahn(p);if(bd<40.){float gr=texture(N,vec3(p/2.1,.33)).g;float lng=dot(p,gleis.zw);vec3 sb=vec3(.150,.138,.124)*(.6+.8*mix(.5,gr,exp(-dist*.008)));sb=mix(sb,vec3(.075,.056,.040),step(.5,fract(lng/1.25))*step(bd,2.5)*exp(-dist*.004)*.8);sb=mix(sb,vec3(.30,.29,.28),smoothstep(.22+dist*.0004,.10,abs(bd-1.35))*.8);A=mix(A,vec3(.115,.105,.060),smoothstep(11.,7.,bd)*.7);A=mix(A,sb,smoothstep(5.6,4.4,bd));}}
  float tree=smoothstep(1500.,1750.,hgt+n2*260.);vec3 al=mix(vec3(.095,.115,.042),vec3(.17,.15,.085),n2);A=mix(A,al,tree*(1.-bio.x));
  // Fels mit Schichtung und feinem Relief
  float st=texture(N,vec3(p.x/900.,hgt/210.,p.y/900.)).a,fs=texture(N,P/137.).a,gs=texture(N,P/39.).g;fs=mix(.5,fs,exp(-dist*.00010));gs=mix(.5,gs,exp(-dist*.00035));vec3 rk=mix(vec3(.135,.125,.115),vec3(.34,.32,.29),st*.62+fs*.22+gs*.16);rk*=mix(vec3(1),vec3(1.65,1.18,.78),bio.x);float rM=smoothstep(.17,.33,sl+(n2-.5)*.14+(fs-.5)*.03)*smoothstep(420.,1000.,hgt);
  vec3 bn=n;float am=mix(.05,1.,max(rM,smoothstep(1500.,1900.,hgt)*.55));{vec3 g=vec3(0);for(int i=0;i<3;i++){float s=i==0?420.:i==1?130.:37.,k=(i==0?.62:i==1?.46:.34)*exp(-dist/(s*48.));float ee=.012;vec3 q=P/s;float b=texture(N,q).a;g+=k*(vec3(texture(N,q+vec3(ee,0,0)).a,texture(N,q+vec3(0,ee,0)).a,texture(N,q+vec3(0,0,ee)).a)-b)/ee*.10;}g-=n*dot(g,n);bn=normalize(n-g*am);}
  A=mix(A,rk,rM);
  float sn=smoothstep(1650.,2150.,hgt+bio.z*2300.-bio.x*2500.-bio.w*900.+(n1-.5)*500.+(fs-.5)*110.+(n.z<0.?150.:-120.))*(1.-smoothstep(.26,.50,(1.-mix(n.y,bn.y,.4*exp(-dist*.00012)))+(gs-.5)*.10));A=mix(A,vec3(.80,.84,.90),sn);
  A=mix(A,vec3(.30,.275,.215),smoothstep(6.,1.5,hgt));
  if(lichY>0.){vec2 q=abs(p-lich.xy)-vec2(platz.z*5.2,lich.w*.93)+(n1-.5)*60.+(n2-.5)*14.;float wi=smoothstep(8.,-8.,max(q.x,q.y));float b1=texture(N,vec3(p/9.,.2)).g,b2=texture(N,vec3(p.yx/2.3,.7)).g,b3=texture(N,vec3(p/90.,.5)).b;float w1=exp(-dist*.004),w2=exp(-dist*.014);vec3 g=mix(vec3(.062,.088,.026),vec3(.128,.128,.050),smoothstep(.3,.7,b3+(b1-.5)*.5*w1));g*=mix(1.,.45+1.1*b1,w1*.75)*mix(1.,.4+1.2*b2,w2*.75);
   // Kiesweg mit Fahrspuren, am Rand von Gras durchwachsen
   vec2 k=vec2(abs(p.x-platz.x)-platz.z,abs(p.y-platz.y)-platz.w)+(b1-.5)*5.+(n2-.5)*7.;float kw=smoothstep(1.6,-1.6,max(k.x,k.y));float gr=texture(N,vec3(p/1.1,.33)).g;vec3 ks=mix(vec3(.20,.178,.142),vec3(.30,.272,.222),b3*.6+b1*.4)*(.72+.56*mix(.5,gr,w2))*(.8+.4*mix(.5,b2,w1));float sp=abs(abs(p.x-platz.x)-platz.z*.55);ks*=mix(1.,.62,smoothstep(1.7,.3,abs(sp-1.1))*(.5+.5*b1));ks=mix(ks,ks*.66,smoothstep(.56,.72,b3+(b1-.5)*.35)*.7);ks=mix(ks,vec3(.045,.04,.036),smoothstep(.22,.10,abs(sp-.72))*exp(-dist*.004));A=mix(A,mix(g,ks,kw),wi);bn=normalize(mix(bn,vec3(0,1,0),wi)+vec3(b2-.5,0.,gr-.5)*.5*w2*wi);n=bn;}
  bn=normalize(bn+vec3(n4-.5,0.,n5-.5)*(.18+.75*fo)*nf);
  float nl=max(dot(bn,sun),0.);float cav=mix(1.,.62+.5*fs,am*nf);
  c=A*(sunC*nl*sh*cs+amb*(.5+.5*n.y)*cav+sunC*.04*max(sun.y,0.)*cs);
 }
 if(fireI>0.){vec3 q=fireP-wp;float d2=dot(q,q);c+=(H.x<0.?vec3(.05):vec3(.10,.09,.06))*vec3(.8,.42,.04)*fireI*15000.*max(q.y/sqrt(d2)+.15,0.)/(d2+3500.);}
 o=vec4(c,1);}`;

// Wolken: Strahl durch die Schicht, Lichtstrahl zur Sonne, halbe Auflösung
export const CLOUDS=`precision highp float;in vec2 uv0;layout(location=0) out vec4 o;layout(location=1) out vec4 od1;uniform sampler2D dep;uniform mat4 iVP;uniform vec3 cam,sun,sunC,amb,flP,fireP;uniform float fr,fl,haze,fireI;uniform vec2 res;${SKYS}${CLOUD}
float hg(float m,float g){return .0796*(1.-g*g)/pow(1.+g*g-2.*g*m,1.5);}
void main(){vec4 q=iVP*vec4(uv0*2.-1.,1.,1.);vec3 rd=normalize(q.xyz/q.w-cam);float z=textureLod(dep,uv0,0.).r;float mx=60000.;if(z<1.){vec4 w=iVP*vec4(vec3(uv0,z)*2.-1.,1.);mx=length(w.xyz/w.w-cam);}
 o=vec4(0,0,0,1);od1=vec4(60000.,mx,0,1);
 float cy=cam.y;float iy=1./(abs(rd.y)<1e-4?1e-4:rd.y);float a=(cLo-cy)*iy,b=(cHi-cy)*iy;float t0=max(min(a,b),0.),t1=min(max(a,b),min(mx,34000.));if(t1<=t0)return;
 float ign=fract(52.9829189*fract(dot(gl_FragCoord.xy+5.588238*mod(fr,64.),vec2(.06711056,.00583715))));
 float mu=dot(rd,sun);float dt=max((min(t1,t0+15000.)-t0)/float(STEPS),16.);float t=t0+dt*ign;
 vec3 S=vec3(0);float T=1.,ds=0.,dw=0.;const float SG=.034;
 float p0=mix(hg(mu,.72),hg(mu,-.18),.38),p1=mix(hg(mu,.42),hg(mu,-.1),.4),p2=hg(mu,.15);
 for(int i=0;i<STEPS;i++){if(t>t1||T<.015)break;vec3 p=cam+rd*t;float d=dens(p,t<16000.);
  if(d>.0008){float tau=0.,l=26.;vec3 lp=p;for(int j=0;j<LSTEPS;j++){lp+=sun*l;tau+=dens(lp,j<2)*l;l*=2.05;}tau*=SG;
   float hh=(p.y-cLo)/(cHi-cLo);float pw=mix(1.,1.-exp(-d*52.),.55*clamp(.5-mu*.5+.25,0.,1.));
   vec3 L=sunC*(exp(-tau)*p0+.55*exp(-tau*.32)*p1+.30*exp(-tau*.09)*p2)*4.6*pw;
   L+=amb*mix(.34,1.15,smoothstep(0.,.75,hh))*mix(1.,.42,storm);
   vec3 fd=p-flP;L+=vec3(.75,.85,1.)*fl*38.*exp(-length(fd)/620.);if(fireI>0.)L+=vec3(1.,.5,.08)*fireI*1.6*exp(-length(p-fireP)/330.);
   float s=d*SG,e=exp(-s*dt);float f=exp(-t*haze*.62);vec3 C=mix(hor(rd),L,f);S+=T*(1.-e)*C;ds+=t*T*(1.-e);dw+=T*(1.-e);T*=e;}
  dt=max(dt,t*.0092);t+=d>.0008?dt:dt*1.35;}
 float fade=1.-smoothstep(24000.,34000.,t0);S*=fade;T=mix(1.,T,fade);
 o=vec4(S,T);if(!(dot(o,vec4(1.))<1e5))o=vec4(0,0,0,1);od1=vec4(dw>.001?ds/dw:min(mx,60000.),mx,0,1);}`;
// Zeitliche Glättung mit Umrechnung auf die alte Kameraposition
export const TAA=`precision highp float;in vec2 uv0;out vec4 o;uniform sampler2D cur,cd,his;uniform mat4 iVP,pVP;uniform vec3 cam;uniform vec2 res;uniform float reset;
void main(){vec4 c=texture(cur,uv0);vec2 e=1./res;vec4 a=c,b=c,m=c,m2=c*c;for(int y=-1;y<=1;y++)for(int x=-1;x<=1;x++){if(x==0&&y==0)continue;vec4 s=textureLod(cur,uv0+vec2(x,y)*e,0.);m+=s;m2+=s*s;}m/=9.;vec4 sd=sqrt(max(m2/9.-m*m,0.));a=m-sd*1.35;b=m+sd*1.35;
 vec4 q=iVP*vec4(uv0*2.-1.,1.,1.);vec3 rd=normalize(q.xyz/q.w-cam);vec4 p=pVP*vec4(cam+rd*textureLod(cd,uv0,0.).r,1.);vec2 u=p.xy/p.w*.5+.5;
 float k=.07;if(u.x<0.||u.y<0.||u.x>1.||u.y>1.||reset>.5)k=1.;vec4 h=clamp(texture(his,u),a,b);o=mix(h,c,k);}`;
export const COMP=`precision highp float;in vec2 uv0;out vec4 o;uniform sampler2D col,dep,cl,cd;uniform mat4 iVP;uniform vec3 cam,sun,sunC;uniform float haze,storm;uniform vec2 cres;${SKYS}
void main(){float z=textureLod(dep,uv0,0.).r;vec4 q=iVP*vec4(uv0*2.-1.,1.,1.);vec3 rd=normalize(q.xyz/q.w-cam);vec3 c;
 if(z>=1.){c=textureLod(col,uv0,0.).rgb;}
 else{vec4 w=iVP*vec4(vec3(uv0,z)*2.-1.,1.);vec3 P=w.xyz/w.w;float d=length(P-cam);c=textureLod(col,uv0,0.).rgb;float hm=max((P.y+cam.y)*.5,0.);float f=1.-exp(-d*haze*exp(-hm/2600.));vec3 fc=hor(rd);c=mix(c*exp(-d*haze*vec3(.10,.25,.55)*.6),fc,f);}
 float dd=60000.;if(z<1.){vec4 w=iVP*vec4(vec3(uv0,z)*2.-1.,1.);dd=length(w.xyz/w.w-cam);}vec2 g=uv0*cres-.5,gi=floor(g),gf=g-gi;vec4 k=vec4(0);float ws=0.;for(int y=0;y<2;y++)for(int x=0;x<2;x++){ivec2 ip=clamp(ivec2(gi)+ivec2(x,y),ivec2(0),ivec2(cres)-1);float md=texelFetch(cd,ip,0).g;float ww=mix(1.-gf.x,gf.x,float(x))*mix(1.-gf.y,gf.y,float(y))+.002;ww/=.02+abs(log(md/dd));k+=texelFetch(cl,ip,0)*ww;ws+=ww;}k/=ws;o=vec4(max(c*k.a+k.rgb,0.),1);}`;
export const FIN=`precision highp float;in vec2 uv0;out vec4 o;uniform sampler2D img;uniform vec3 sp;uniform sampler2D cl;uniform float ex,rain,time,fl,asp,calm;
vec3 aces(vec3 v){// je Farbkanal wie ein Kamerasensor: Helles Orange wird gelb statt rosa
 v.g+=max(v.b-v.g,0.)*.05;vec3 a=v*(v+.0245786)-.000090537,b=v*(.983729*v+.432951)+.238081;v=a/b;return clamp(mix(vec3(dot(v,vec3(.25,.6,.15))),v,.90),0.,1.);}
float h(vec2 p){return fract(sin(dot(p,vec2(12.9898,78.233)))*43758.5453);}
void main(){vec3 c=textureLod(img,uv0,0.).rgb;if(sp.z>.0){vec2 d=(sp.xy-uv0);float s=0.;float j=fract(52.9829*fract(dot(gl_FragCoord.xy,vec2(.0671,.00584))));for(int i=0;i<20;i++){vec2 u=uv0+d*(float(i)+j)/20.;s+=textureLod(cl,u,0.).a*step(u.y,1.2);}s/=20.;float r=length(d*vec2(asp,1.));c+=vec3(1.,.82,.58)*sp.z*max(s*s-.12,0.)*exp(-r*4.6);}
 vec3 b=vec3(0);for(int i=3;i<8;i++)b+=min(textureLod(img,uv0,float(i)).rgb,vec3(9.));c=mix(c,b/5.,.075);
 c*=ex;
 if(rain>.01){float s=0.;for(int i=0;i<4;i++){float f=float(i);vec2 u=uv0*vec2(asp,1.)*(5.+f*5.);u.x+=u.y*(.16+.03*f);u.y+=time*(9.+3.*f)*calm;vec2 g=vec2(u.x*7.,u.y*.55);vec2 id=floor(g);float r=h(id+f*9.);vec2 k=fract(g);s+=step(.72,r)*smoothstep(.11,.0,abs(k.x-.5))*smoothstep(0.,.3,k.y)*smoothstep(1.,.5,k.y)*(.30-.05*f);}c+=s*rain*vec3(.10,.115,.13)*(1.+fl*3.);}
 vec2 v=uv0-.5;c*=1.-dot(v,v)*.42;c=aces(c*1.42);c=pow(c,vec3(1./2.2));c=mix(c,smoothstep(0.,1.,c),.42);{float l=dot(c,vec3(.25,.6,.15));c=max(mix(vec3(l),c,1.03),0.);c*=mix(vec3(.965,.99,1.04),vec3(1.012,1.0,.972),smoothstep(.12,.75,l));}c+=(h(gl_FragCoord.xy+fract(time)*61.)-.5)*.018;o=vec4(c,1);}`;

export const BG_V=`out vec2 uv0;void main(){uv0=uv;gl_Position=vec4(position.xy,1.,1.);}`;
export const BG_F=`precision highp float;in vec2 uv0;out vec4 o;uniform mat4 iVP;uniform vec3 cam,sun,sunC;uniform float storm;${SKYS}
void main(){vec4 q=iVP*vec4(uv0*2.-1.,1.,1.);vec3 rd=normalize(q.xyz/q.w-cam);vec3 c=hor(rd);float m=dot(rd,sun);c+=sunC*(smoothstep(.99996,.99999,m)*60.+.35*pow(max(m,0.),1800.)+.02*pow(max(m,0.),90.))*(1.-storm)*step(0.,rd.y);o=vec4(c,1);}`;

// Kantenglättung und leichte Schärfung am fertigen Bild
export const AA=`precision highp float;in vec2 uv0;out vec4 o;uniform sampler2D img;uniform vec2 px;float l(vec3 c){return dot(c,vec3(.299,.587,.114));}
void main(){vec3 m=textureLod(img,uv0,0.).rgb,a=textureLod(img,uv0+vec2(-1,-1)*px,0.).rgb,b=textureLod(img,uv0+vec2(1,-1)*px,0.).rgb,c=textureLod(img,uv0+vec2(-1,1)*px,0.).rgb,d=textureLod(img,uv0+vec2(1,1)*px,0.).rgb;float A=l(a),B=l(b),C=l(c),E=l(d),M=l(m);float mn=min(M,min(min(A,B),min(C,E))),mx=max(M,max(max(A,B),max(C,E)));
 if(mx-mn>max(.045,mx*.14)){vec2 g=vec2(-((A+B)-(C+E)),(A+C)-(B+E));float r=max((A+B+C+E)*.03125,.0078);g=clamp(g/(min(abs(g.x),abs(g.y))+r),-8.,8.)*px;vec3 q=.5*(textureLod(img,uv0-g/6.,0.).rgb+textureLod(img,uv0+g/6.,0.).rgb),w=q*.5+.25*(textureLod(img,uv0-g*.5,0.).rgb+textureLod(img,uv0+g*.5,0.).rgb);float W=l(w);m=W<mn||W>mx?q:w;}
 else m=clamp(m+(m*4.-a-b-c-d)*.13,min(m,min(min(a,b),min(c,d)))*.9,vec3(1.));o=vec4(m,1);}`;
