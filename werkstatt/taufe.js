// Vorberechneter Film: Taufe des ersten Schiffs. Bild für Bild mit dem Pfadverfolger gerechnet (scripts/taufe.mjs).
// Maße in Metern. Die Schiffsachse liegt auf x, der Bug zeigt nach +x und endet bei x=0.
import {Kit,V,T,P,H,S,rng,flaeche,huegel,wiese,baum,tex} from './bauhof.js';import {mensch} from './bauhof.js';
import {gewebe,pf,HOLZ,belichte} from './kulissen.js';
const HB=13,HH=19,AY=8.6,R=5.6,HL=64; // Halle: halbe Breite, Firsthöhe, Achshöhe, Rumpfradius, Länge
const kl=(v,a=0,b=1)=>Math.min(b,Math.max(a,v)),glatt=(a,b,x)=>{x=kl((x-a)/(b-a));return x*x*(3-2*x)};
const Q=o=>new T.MeshPhysicalMaterial(o);let W;const stoffe=()=>W??={
 huelle:gewebe((u,v)=>{const n=pf(u*4,v*4,4,4,3,4),f=pf(u*220,v*220,220,220,9,2),bu=Math.abs(u-.5)*2,bv=Math.abs(v-.5)*2,nu=bu>.985?1:0,nv=bv>.985?1:0,falte=.5+.5*Math.sin(v*6.283*3+pf(u*3,v*6,3,6,5,3)*5),k=.93+.10*(n-.5)+.05*(f-.5)-.10*Math.max(nu,nv)-.05*kl((bv-.9)*10);return[.58*k,.61*k,.645*k,.45+.22*Math.sin(kl(bu)*H)*.4+.1*falte+.12*f-.25*Math.max(nu,nv)]},{roughness:.42,metalness:.28,bumpScale:.4,clearcoat:.25,clearcoatRoughness:.42}),
 balken:HOLZ(0xb98f5c,0x966b3e,0x4a2e17,{s:5,ro:.72,cc:0}),brett:HOLZ(0xa58560,0x7f6040,0x3c2817,{s:31,ro:.78,cc:0,bs:.9}),
 bretter:[[0xa58560,0x7f6040,0x3c2817,31],[0x94764f,0x705335,0x33210f,37],[0xb29168,0x8b6a47,0x46301c,41],[0x9b8264,0x776047,0x3a2a1b,43]].map(([a,b,c,s])=>HOLZ(a,b,c,{s,ro:.8,cc:0,bs:.9})),
 boden:gewebe((u,v)=>{const a=pf(u*5,v*5,5,5,2,5),b=pf(u*60,v*60,60,60,6,3),q=.30+.16*(a-.5)+.10*(b-.5);return[q*1.02,q*.93,q*.82,.5+.5*(b-.5)]},{roughness:.88,bumpScale:.5}),
 kappe:Q({color:0xc8a062,metalness:1,roughness:.24}),stahl:Q({color:0x8f979b,metalness:1,roughness:.34}),
 glas:Q({color:0x0c2412,roughness:.07,clearcoat:1,clearcoatRoughness:.03}),folie:Q({color:0xd8ac4e,metalness:1,roughness:.30}),band:Q({color:0xf2ede2,roughness:.5,side:T.DoubleSide}),rot:Q({color:0x9c2320,roughness:.6,side:T.DoubleSide}),
 schaum:Q({color:0xf6f1e4,roughness:.35}),tropfen:Q({color:0xf0dfae,roughness:.05,transparent:true,opacity:.4}),laub:[0x26401d,0x35542a,0x1d3318].map(c=>Q({color:c,roughness:.55,side:T.DoubleSide})),
 etikett:Q({map:tex(512,256,(g,w,h)=>{g.fillStyle='#efe6cc';g.fillRect(0,0,w,h);g.strokeStyle='#8a6a2c';g.lineWidth=8;g.strokeRect(14,14,w-28,h-28);g.fillStyle='#3a2a14';g.textAlign='center';g.font='600 62px Jost,serif';g.fillText('SEEWEIN',w/2,116);g.font='400 32px Jost,serif';g.fillText('Cuvée 1900',w/2,174)}),roughness:.6})};
const radius=s=>s<24?R*Math.pow(1-Math.pow(1-s/24,2),.56):s<60?R:R*Math.sqrt(Math.max(0,1-Math.pow((s-60)/50,2)));
// Zuschauer: einmal gebaut, damit in jedem Bild dieselben Leute an derselben Stelle stehen
let LT;const leute=()=>{if(LT)return LT;const k=new Kit(),z=rng(21),wer=i=>i%3===1?{st:.03,rock:1,hut:'rund',c:[0x4a2f38,0x35443f,0x6a5a48,0x2c3550][i%4]}:{st:.03,c:[0x1f2b3a,0x2b2622,0x3a3a3c][i%3]};for(let i=0;i<46;i++){const s=i%2?1:-1;mensch(k,s>0?(i%3?-1-z()*7:-27-z()*14):-3-z()*34,s*(7.4+z()*3.8),(s>0?P:0)+(z()-.5)*.9,wer(i))}for(let i=0;i<9;i++)mensch(k,6+z()*5,3+z()*6,-H+(z()-.5)*.8,wer(i+1));return LT=k.g};
/** Halle, Schiff und Schmuck: bleiben in jedem Bild gleich, nur das Tor bewegt sich */
function halle(k,tor,voll=true){const w=stoffe();
 w.boden.userData.m=9;flaeche(k,HL+60,2*HB,w.boden,-HL/2+20,0,0);
 // Außenhaut: Bretterwand mit hohem Fensterband, Dach mit Oberlichtern
 const x0=-HL,x1=14,L=x1-x0,xm=(x0+x1)/2,wand=11,zb=rng(3),bret=(l,h,d,x,y,z,rx=0)=>k.put(new T.BoxGeometry(l,h,d),w.bretter[zb()*4|0],x,y+(zb()-.5)*.008,z+(zb()-.5)*.012,rx+(zb()-.5)*.02),reihe=(y0,y1,z)=>{const n=Math.round((y1-y0)/.29),h=(y1-y0)/n;for(let j=0;j<n;j++)for(let x=x0-(j%2)*3;x<x1;x+=6){const a=Math.max(x0,x),b=Math.min(x1,x+6);if(b-a>.1)bret(b-a-.008,h-.012,.05,(a+b)/2,y0+(j+.5)*h,z)}};
 for(const s of[-1,1]){reihe(0,4.2,s*HB);reihe(wand-1.7,wand,s*HB);k.box(L,4.2,.02,w.balken,xm,2.1,s*(HB+.06));k.box(L,1.7,.02,w.balken,xm,wand-.85,s*(HB+.06));for(let x=x0;x<x1;x+=2){k.box(.12,5.2,.1,w.balken,x,6.8,s*HB);k.box(2,.07,.07,w.balken,x+1,5.9,s*HB);k.box(2,.07,.07,w.balken,x+1,7.6,s*HB)}
  const n=Math.hypot(HB,HH-wand),a=Math.atan2(HH-wand,HB);for(const[p,q]of[[0,.55],[.72,1]]){k.put(new T.BoxGeometry(L,.03,n*(q-p)),w.balken,xm,wand+.06+(HH-wand)*(p+q)/2,s*HB*(1-(p+q)/2),s*a);const m=Math.round(n*(q-p)/.3);for(let j=0;j<m;j++){const f=p+(q-p)*(j+.5)/m;for(let x=x0-(j%2)*3;x<x1;x+=6){const A=Math.max(x0,x),B=Math.min(x1,x+6);if(B-A>.1)bret(B-A-.01,.05,n*(q-p)/m-.012,(A+B)/2,wand+(HH-wand)*f,s*HB*(1-f),s*a)}}}}
 // Binder alle fünf Meter
 for(let x=x0+2;x<x1;x+=6)for(const s of[-1,1]){k.box(.34,wand,.42,w.balken,x,wand/2,s*(HB-.35));const A=V(x,wand,s*(HB-.3)),B=V(x,HH-.3,0),A2=V(x,wand-1.6,s*(HB-.5)),B2=V(x,HH-2,0);k.bar(A,B,.26,.30,w.balken);k.bar(A2,B2,.2,.24,w.balken);for(let i=0;i<6;i++)k.bar(A.clone().lerp(B,i/6),A2.clone().lerp(B2,(i+.7)/6),.11,.13,w.balken)}
 for(const z of[-8,-4,0,4,8])k.box(L,.2,.16,w.balken,xm,HH-.45-Math.abs(z)*(HH-wand)/HB,z);
 // Rückwand und Tor vorn: zwei Flügel, die zur Seite gleiten
 k.box(.12,wand,2*HB,w.brett,x0,wand/2,0);for(const s of[-1,1]){const g=new Kit(),b=HB+.1;for(let i=0;i<13;i++)g.box(.08,15.2,.98,w.bretter[i%4],0,7.6,(i+.5)*1);for(const y of[1.2,7.4,13.6])g.box(.16,.3,b,w.balken,-.1,y,b/2);g.bar(V(-.12,1.2,.4),V(-.12,7.4,b-.4),.22,.12,w.balken);g.bar(V(-.12,7.4,.4),V(-.12,13.6,b-.4),.22,.12,w.balken);g.g.rotation.y=s>0?0:P;g.g.scale.x=s>0?1:-1;g.g.position.set(x1,0,s*(.01+tor*11.6));k.g.add(g.g)}
 k.box(.2,HH-15,14,w.brett,x1-.1,17,0);for(const s of[-1,1])k.box(.2,3.6,6.6,w.brett,x1-.1,15,s*6.6);
 // Draußen: Wiese, Bäume, Hügel vor hellem Himmel
 const aus=new Kit();flaeche(aus,500,300,wiese(),0,-155,-.05);huegel(aus,2);for(let i=0;i<7;i++)baum(aus,-34+i*11,-46-(i*7%13),8+i%3*2,i+3,{n:1800});aus.g.rotation.y=-H;aus.g.position.set(x1+.5,0,0);k.g.add(aus.g);
 // Schiff
 const pts=[];for(let i=0;i<=150;i++){const s=HL*1.0*Math.pow(i/150,1.8)*.93;pts.push([radius(s),s,s])}const g=new T.LatheGeometry(pts.map(p=>new T.Vector2(Math.max(.001,p[0]),p[1])),144),u=g.attributes.uv,q=g.attributes.position;for(let i=0;i<u.count;i++)u.setXY(i,u.getX(i)*20,q.getY(i)/3.2);k.put(g,w.huelle,0,AY,0,0,0,H);
 // Bugkappe aus Messing mit Nieten und Haltezapfen
 const kap=[[0,-.0125]];for(let i=0;i<=30;i++){const s=.20*Math.pow(i/30,1.7);kap.push([radius(s)+.012,s-.012])}k.put(new T.LatheGeometry(kap.map(p=>new T.Vector2(Math.max(.001,p[0]),p[1])),96),w.kappe,0,AY,0,0,0,H);{const r=radius(.17)+.012;for(let i=0;i<30;i++){const a=i/30*2*P;k.sph(.012,w.kappe,-.158,AY+Math.cos(a)*r,Math.sin(a)*r)}}
 // Grüne Girlande mit weißem Band um die Kappe
 const r=rng(5),ring=radius(.42)+.05,la=[];for(let i=0;i<3000;i++){const a=r()*2*P,b=r()*2*P,d=.075*Math.sqrt(r());la.push([-.42+Math.cos(b)*d,AY+Math.cos(a)*(ring+Math.sin(b)*d),Math.sin(a)*(ring+Math.sin(b)*d),r()*6,r()*6,r()*6,.6+r()*.7])}w.laub.forEach((m,j)=>{const b=la.filter((_,i)=>i%3===j),g=new T.PlaneGeometry(.05,.022,2,1),p=g.attributes.position;for(let i=0;i<p.count;i++)if(Math.abs(p.getX(i))>.02)p.setY(i,0);else p.setZ(i,.006);g.computeVertexNormals();const I=new T.InstancedMesh(g,m,b.length),o=new T.Object3D();b.forEach((q,i)=>{o.position.set(q[0],q[1],q[2]);o.rotation.set(q[3],q[4],q[5]);o.scale.setScalar(q[6]*1.5);o.updateMatrix();I.setMatrixAt(i,o.matrix)});k.g.add(I)});
 {const p=[];for(let i=0;i<=160;i++){const a=i/160*2*P,b=a*13;p.push([-.42+Math.cos(b)*.092,AY+Math.cos(a)*(ring+Math.sin(b)*.092),Math.sin(a)*(ring+Math.sin(b)*.092)])}k.tube(p,.011,w.band,900)}
 // Taufgerüst mit Bohlen und Geländer
 const by=AY-1.75;for(let i=0;i<12;i++)k.box(.225,.05,3.4,w.brett,.55+i*.235,by,0);for(const x of[.6,3.1])for(const z of[-1.6,1.6]){k.box(.14,by,.14,w.balken,x,by/2,z);k.bar(V(x,.4,z),V(x,by-.3,-z),.09,.07,w.balken)}for(const z of[-1.6,1.6]){for(const x of[.62,1.85,3.08])k.box(.08,1.05,.08,w.balken,x,by+.52,z);k.box(2.7,.07,.1,w.balken,1.85,by+1.06,z)}
 for(const z of[-1.36,-.44]){k.bar(V(3.05,by+.05,z),V(3.25+18.6*.3,0,z),.05,.26,w.balken);k.bar(V(3.15,by+1,z),V(3.25+18.6*.3,1,z),.05,.05,w.balken)}for(let i=0;i<18;i++)k.box(.27,.05,.9,w.brett,3.25+i*.3,by-.2-i*.36,-.9);
 if(voll)k.g.add(leute());
 // Haltetaue und Wimpelkette
 for(let x=-6;x>-50;x-=9)for(const s of[-1,1])k.rod(V(x,AY-radius(-x)*.72,s*radius(-x)*.69),V(x+1.5,.1,s*(HB-3.5)),.018,w.band,6);
 for(const s of[-1,1])for(let j=0;j<30;j++){const x=12-j*1.6,y=11.3-.8*Math.sin((j%6)/6*P),z=s*(HB-.75),f=new T.Shape([[-.32,0],[.32,0],[0,-.8]].map(p=>new T.Vector2(...p)));k.put(new T.ShapeGeometry(f),j%2?w.band:w.rot,x,y,z,.12*Math.sin(j),0,0)}
}
const LEN=4.3,A0=.50,OM=Math.sqrt(9.81/LEN);
/** Pendel mit Flasche. t in Filmsekunden, nach dem Aufprall läuft die Zeit langsamer */
export const AUFPRALL=.55+H/OM;
function flasche(k,t){const w=stoffe(),r=.045,hit=t>=AUFPRALL,px=.062+r,PV=V(px,AY+.02+LEN+.13,0);
 const th=hit?0:t<.55?A0:A0*Math.cos(OM*(t-.55)),nach=hit?(t-AUFPRALL)*.17:0;
 const q=new Kit();q.g.position.copy(PV);q.g.rotation.z=hit?.02*Math.exp(-nach*3)+Math.sin(nach*5)*.05:th;k.g.add(q.g);const y0=-LEN-.17; // Boden der Flasche
 const prof=[[0,.012],[.03,.004],[r-.004,0],[r,.008],[r,.155],[r*.97,.172],[r*.80,.196],[r*.55,.222],[r*.40,.248],[.0155,.275],[.0148,.300]];
 if(!hit)q.lathe(prof,w.glas,0,y0,0);else{const o=[];for(const p of prof)if(p[1]>.19)o.push(p);const g=new T.LatheGeometry(o.map(p=>new T.Vector2(...p)),56),a=g.attributes.position;for(let i=0;i<a.count;i++)if(a.getY(i)<.2){const f=Math.atan2(a.getZ(i),a.getX(i));a.setY(i,a.getY(i)+.018*Math.sin(f*5)+.012*Math.sin(f*11+1))}g.computeVertexNormals();const m=w.glas.clone();m.side=T.DoubleSide;q.put(g,m,0,y0,0)}
 q.lathe([[.0165,.255],[.0168,.30],[.0185,.302],[.0185,.312],[.0168,.314],[.0165,.322],[0,.324]],w.folie,0,y0,0);
 if(!hit){const e=new T.CylinderGeometry(r+.0006,r+.0006,.075,48,1,true,-.95+H,1.9);q.put(e,w.etikett,0,y0+.085,0)}
 q.cyl(.004,.004,LEN-.15,w.band,0,-(LEN-.15)/2,0,0,0,0,8);for(const s of[-1,1]){q.tor(.028,.0045,w.band,s*.026,y0+.29,.018,0,s*.5,s*.3);q.tube([[0,y0+.285,.018],[s*.02,y0+.24,.034],[s*.03,y0+.19,.055],[s*.045,y0+.15,.05]],.0042,w.band,16)}
 if(!hit)return;
 // Scherben, Spritzer und Schaum: fliegen vom Aufprallpunkt weg, mit Schwerkraft
 const z=rng(77),mitte=V(px,PV.y+y0+.09,0),s=nach,ob=new T.Object3D(),fall=(p,v)=>p.clone().addScaledVector(v,s).add(V(0,-4.9*s*s,0));
 const sch=new T.BufferGeometry();sch.setAttribute('position',new T.Float32BufferAttribute([0,0,0, 1,0,.1, .35,.9,0, 0,0,.12, 1,0,.22, .35,.9,.12],3));sch.setIndex([0,2,1,3,4,5,0,1,4,0,4,3,1,2,5,1,5,4,2,0,3,2,3,5]);const sg=sch.toNonIndexed();sg.computeVertexNormals();
 const N=170,I=new T.InstancedMesh(sg,w.glas,N);for(let i=0;i<N;i++){const a=z()*2*P,h=(z()-.5)*.17,d=V(Math.cos(a),0,Math.sin(a)),p=mitte.clone().addScaledVector(d,r).add(V(0,h,0)),v=d.clone().multiplyScalar(.5+z()*1.5).add(V(.35+z()*1.0,(z()-.35)*1.6+h*6,(z()-.5)*.9));if(v.x<0)v.x*=-.45;ob.position.copy(fall(p,v));ob.rotation.set(z()*6+s*z()*24,z()*6+s*z()*20,z()*6);ob.scale.setScalar(.006+.024*Math.pow(z(),2.2));ob.updateMatrix();I.setMatrixAt(i,ob.matrix)}k.g.add(I);
 const tr=(n,m,g,gr,tempo,seed)=>{const y=rng(seed),J=new T.InstancedMesh(g,m,n);for(let i=0;i<n;i++){const a=y()*2*P,c=y()*2-1,e=Math.sqrt(1-c*c),v=V(.25+Math.abs(e*Math.cos(a))*.95,c*.95+.35,e*Math.sin(a)).multiplyScalar(tempo*(.15+Math.pow(y(),1.4))),p=mitte.clone().add(V((y()-.5)*.06,(y()-.5)*.15,(y()-.5)*.07)),br=Math.exp(-s*1.2),x=p.clone().addScaledVector(v,s*br).add(V(0,-4.9*s*s,0));if(x.x<.03&&Math.hypot(x.y-AY,x.z)<.6)x.x=.03+y()*.02;const vv=v.clone().multiplyScalar(br).add(V(0,-9.8*s,0)),l=1+Math.min(2.6,vv.length()*.55);ob.position.copy(x);ob.quaternion.setFromUnitVectors(V(0,1,0),vv.normalize());const q=gr*(.35+1.5*Math.pow(y(),4));ob.scale.set(q,q*l,q);ob.updateMatrix();J.setMatrixAt(i,ob.matrix)}k.g.add(J)};
 const ku=new T.SphereGeometry(1,8,6);tr(3200,w.schaum,ku,.0021,3.4,11);tr(1100,w.tropfen,ku,.0036,2.9,12);tr(2400,w.schaum,ku,.0030*Math.exp(-s*1.5),1.5,13);
 // Schaum läuft über die Kappe
 {const y=rng(14),n=2600,J=new T.InstancedMesh(ku,w.schaum,n);for(let i=0;i<n;i++){const b=(y()-.5)*.17+(y()-.5)*.25*kl(s*3),l=-y()*(.05+.75*Math.min(.55,s))+.05*(y()-.3),d=Math.hypot(b,l);let sx=0;while(radius(sx)<d&&sx<.4)sx+=.002;ob.position.set(-sx+.014,AY+l,b*(1-.3*kl(-l*3)));ob.rotation.set(0,0,0);ob.scale.setScalar((.0014+.0050*Math.pow(y(),3))*kl(s*14));ob.updateMatrix();J.setMatrixAt(i,ob.matrix)}k.g.add(J)}
}
const GRUND={fps:24,w:1280,h:720,bounces:7,vig:.35,warm:.35,denoise:.24,grain:.010,alter:.5,fog:{c:[.05,.047,.04],d:.006}};
/** Drei Einstellungen: Länge in Sekunden, Kamera und Licht je Zeitpunkt */
export const FILM={
 halle:{dauer:4,bild:t=>{const k=new Kit(),u=t/4;halle(k,0);flasche(k,0);return[k,{...GRUND,eye:[9.6-u*1.3,2.0+u*.5,-7.4+u*2.6],at:[-9,8.6,.6],fov:58,expo:.9,sky:{a:[4.6,5,5.4],b:[2,2.9,4.3],g:[.6,.6,.5],clouds:.6},sun:{d:[.22,.52,.83],c:[92,74,50],r:.006},dunst:.006}]}},
 flasche:{dauer:4.5,bild:t=>{const k=new Kit(),u=t/5.2;halle(k,0,false);flasche(k,t);return[k,{...GRUND,eye:[1.72-u*.16,AY+.17,1.92-u*.14],at:[.30-.05*u,AY-.04,0],fov:31,lens:.012,focus:2.33-u*.2,expo:1.15,sky:{a:[4.6,5,5.4],b:[2,2.9,4.3],g:[.6,.6,.5],clouds:.6},sun:{d:[.45,.42,.79],c:[92,74,50],r:.006},dunst:.004}]}},
 tor:{dauer:4.6,bild:t=>{const k=new Kit(),u=t/4.6;halle(k,glatt(.1,4.4,t));return[k,{...GRUND,eye:[-19+u*2,1.75,9.6],at:[10,7.0,-1.5],fov:52,expo:1.0-.45*glatt(.4,4,t),sky:{a:[5.4,5.6,5.8],b:[2.2,3.1,4.6],g:[.8,.8,.6],clouds:.7},sun:{d:[.86,.36,.30],c:[96,76,50],r:.006},dunst:.0045}]}}
};
export {belichte};
