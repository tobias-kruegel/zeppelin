import * as T from 'three';
// Maße des gerade gebauten Schiffs; build() setzt sie
let L=236,R=15.2,prof;
export const NF=28;
const DROP=t=>t<.27?Math.pow(Math.max(0,1-((.27-t)/.27)**2.15),.56):t<.55?1:Math.max(.012,1-Math.pow((t-.55)/.45,2.15)*.985);
const CYL=t=>t<.13?Math.pow(Math.max(0,1-((.13-t)/.13)**2.1),.6):t<.84?1:Math.max(.05,1-Math.pow((t-.84)/.16,2)*.95);
const MID=t=>t<.19?Math.pow(Math.max(0,1-((.19-t)/.19)**2.1),.57):t<.7?1:Math.max(.03,1-Math.pow((t-.7)/.3,2.1)*.97);
export const profile=shape=>shape==='zyl'?CYL:shape==='verkl'?MID:DROP;
/** Lage der Motorgondeln: [Längslage, Winkel] */
export const engineSpots=n=>{const a=[];const pairs=[[.45,56],[.60,50],[.33,52],[.70,46]];for(let i=0;i<Math.floor(n/2);i++){const[t,w]=pairs[i%4];a.push([t,w],[t,-w])}if(n%2)a.push([.725,0]);return a};
const rnd=(s=>()=>{s=Math.imul(s^s>>>15,2246822519)+0x9E3779B9|0;return((s^s>>>13)>>>0)/4294967296})(5);
// Hülle: aluminiumlackierter Stoff. Farbe, Rauheit und Relief kommen aus gezeichneten Karten.
function skin(SP){const W=4096,H=1792,c=document.createElement('canvas');c.width=W;c.height=H;const g=c.getContext('2d');g.fillStyle='#bfc2c1';g.fillRect(0,0,W,H);const fh=H/NF;
 // weiche, großflächige Unterschiede im Lack
 for(let i=0;i<260;i++){const x=rnd()*W,y=rnd()*H,r=90+rnd()*330,q=g.createRadialGradient(x,y,0,x,y,r),d=rnd()>.5?'255,253,247':'58,64,70',a=.018+rnd()*.035;q.addColorStop(0,`rgba(${d},${a})`);q.addColorStop(1,`rgba(${d},0)`);g.fillStyle=q;g.save();g.translate(0,y);g.scale(1,.45);g.translate(0,-y);g.fillRect(x-r,y-r,2*r,2*r);g.restore()}
 // einzelne ausgebesserte Bahnen
 for(let k=0;k<NF;k++)for(let i=0;i<48;i++){const v=rnd();g.fillStyle=v>.5?`rgba(255,255,255,${(v-.5)*.022})`:`rgba(30,36,44,${(.5-v)*.026})`;g.fillRect(i*W/48,k*fh,W/48,fh);if(rnd()>.985){g.fillStyle='rgba(235,238,238,.16)';g.fillRect(i*W/48+8,k*fh+8,W/48*(.4+rnd()*.5),fh*(.4+rnd()*.4))}}
 for(let i=0;i<=48;i++){const x=i*W/48;const q=g.createLinearGradient(x-9,0,x+9,0);q.addColorStop(0,'rgba(38,42,48,0)');q.addColorStop(.5,`rgba(38,42,48,${i%3?.13:.26})`);q.addColorStop(1,'rgba(38,42,48,0)');g.fillStyle=q;g.fillRect(x-9,0,18,H)}
 for(let k=0;k<NF;k++){const y=k*fh;const q=g.createLinearGradient(0,y-7,0,y+7);q.addColorStop(0,'rgba(38,42,48,0)');q.addColorStop(.45,'rgba(38,42,48,.24)');q.addColorStop(.6,'rgba(255,255,255,.12)');q.addColorStop(1,'rgba(255,255,255,0)');g.fillStyle=q;g.fillRect(0,y-7,W,14)}
 // Regenspuren laufen am Rumpf nach unten, Ruß hinter den Motoren
 for(let i=0;i<1500;i++){const x=rnd()*W,s=rnd()>.5?1:-1,a=(180-s*(20+rnd()*110))/360*H,l=30+rnd()*150;const y0=a,y1=a+(a<H/2?-l:l);const q=g.createLinearGradient(0,y0,0,y1);const v=rnd()*.06;q.addColorStop(0,`rgba(52,50,46,${v})`);q.addColorStop(1,'rgba(52,50,46,0)');g.fillStyle=q;g.fillRect(x,Math.min(y0,y1),1+rnd()*3,l)}
 {const q=g.createLinearGradient(0,0,0,H);q.addColorStop(0,'rgba(70,66,58,.20)');q.addColorStop(.22,'rgba(70,66,58,0)');q.addColorStop(.78,'rgba(70,66,58,0)');q.addColorStop(1,'rgba(70,66,58,.20)');g.fillStyle=q;g.fillRect(0,0,W,H)}
 for(const[t,a]of SP.flatMap(([t,a])=>a?[[t,(a+360)%360]]:[[t,3],[t,357]])){const x=(t+.018)*W,y=a/360*H;for(let i=0;i<16;i++){const l=W*(.05+rnd()*.13),yy=y+(rnd()-.5)*46;const q=g.createLinearGradient(x,0,x+l,0);q.addColorStop(0,'rgba(24,22,20,.085)');q.addColorStop(1,'rgba(24,22,20,0)');g.fillStyle=q;g.fillRect(x,yy,l,4+rnd()*15)}}
 // Kontaktschatten über der Gondel
 for(const y of[0,H]){const q=g.createRadialGradient(0,0,0,0,0,1);q.addColorStop(0,'rgba(12,14,17,.62)');q.addColorStop(.6,'rgba(12,14,17,.38)');q.addColorStop(1,'rgba(12,14,17,0)');g.save();g.translate(.193*W,y);g.scale(W*.088,H*.062);g.fillStyle=q;g.beginPath();g.arc(0,0,1,0,7);g.fill();g.restore()}
 for(const a of[0,90,180,270,360]){const y=a/360*H,q=g.createLinearGradient(0,y-26,0,y+26);q.addColorStop(0,'rgba(16,18,22,0)');q.addColorStop(.5,'rgba(16,18,22,.42)');q.addColorStop(1,'rgba(16,18,22,0)');g.fillStyle=q;g.fillRect(W*.768,y-26,W*.15,52)}
 // Luken und Entlüftung
 for(let i=0;i<13;i++){const x=(.13+i*.056)*W;for(const y of[H*.5-30,H*.5+14]){g.fillStyle='rgba(30,33,37,.55)';g.fillRect(x,y,15,15);g.fillStyle='rgba(225,228,228,.35)';g.fillRect(x+2,y+2,11,3)}}
 return{c,g,W,H}}
function bump(){const S=512,c=document.createElement('canvas');c.width=c.height=S;const g=c.getContext('2d'),I=g.createImageData(S,S);const w=[];for(let i=0;i<9;i++)w.push([2+Math.floor(rnd()*6),2+Math.floor(rnd()*7),rnd()*6.28,.4+rnd()]);
 for(let y=0;y<S;y++)for(let x=0;x<S;x++){const u=x/S,v=y/S,eu=Math.min(u,1-u),ev=Math.min(v,1-v);let h=.5-.075*Math.pow(Math.sin(Math.PI*u),.6)*Math.pow(Math.sin(Math.PI*v),.6);let f=0;for(const[a,b,p,k]of w)f+=k*Math.sin(6.283*(a*u+b*v)+p+1.4*Math.sin(6.283*u+p));h+=f*.0042;h+=.020*Math.exp(-eu*16)*Math.sin(v*150+4*Math.sin(v*11))+.016*Math.exp(-ev*18)*Math.sin(u*120+3*Math.sin(u*9));h+=(rnd()-.5)*.0025;if(eu<.008)h+=.09;if(ev<.010)h+=.12;if(eu>.012&&eu<.017)h+=.03;const i=(y*S+x)*4;I.data[i]=I.data[i+1]=I.data[i+2]=Math.max(0,Math.min(255,h*255));I.data[i+3]=255}g.putImageData(I,0,0);const t=new T.CanvasTexture(c);t.wrapS=t.wrapT=T.RepeatWrapping;t.anisotropy=12;return t}
/** Baut ein Schiff. o: {L,R,shape,name,tag,engines,kw,holz} */
export function build(o={}){
 L=o.L??236;R=o.R??15.2;prof=profile(o.shape??'kanal');const SP=engineSpots(o.engines??5);
 const G=new T.Group();const{c,g,W,H}=skin(SP);const gs=Math.min(1.35,Math.max(.4,R/15.2)),es=Math.min(1.3,Math.max(.42,.42+Math.sqrt(o.kw??400)/33)),gT=(o.shape==='zyl')?.25:.19;
 // Winkel 0 = unten, wächst nach steuerbord (+z)
 const ang=k=>k/NF*Math.PI*2;
 const lab=(txt,a,size,x,flip,col='#23272c',f='700')=>{g.save();g.translate(x*W,a/(2*Math.PI)*H);if(!flip)g.scale(-1,-1);g.fillStyle=col;g.font=`${f} ${size}px "Jost","Futura","Century Gothic",sans-serif`;g.textAlign='center';g.textBaseline='middle';g.scale(W/L/(H/(2*Math.PI*R)),1);g.fillText(txt,0,0);g.restore()};
 const deg=Math.PI/180;
 for(const s of[0,1]){const nm=(o.name??'Bodensee').toUpperCase(),k=Math.min(1,L/R/15.5);lab(nm,(s?258:102)*deg,Math.min(96,1150/nm.length)*k,.33,!!s);lab(o.tag??'LZ 1',(s?258:102)*deg,120*k,.665,!!s)}
 g.fillStyle='#7d1f16';g.fillRect(W*.742,0,W*.012,H);
 const map=new T.CanvasTexture(c);map.colorSpace=T.SRGBColorSpace;map.anisotropy=16;map.flipY=false;
 const M=110,P=[],N=[],U=[],U1=[],I=[];const pt=(t,a)=>{const r=prof(t)*R;return[(.5-t)*L,-r*Math.cos(a),r*Math.sin(a)]};
 const ts=[];for(let i=0;i<=M;i++){const u=i/M;ts.push(u<.35?Math.pow(u/.35,1.75)*.27:.27+(u-.35)/.65*.73)}
 let b=0;for(let k=0;k<NF;k++){const a0=ang(k),a1=ang(k+1),am=(a0+a1)/2;for(let i=0;i<=M;i++){const t=ts[i],e=.0015;const dr=(prof(Math.min(1,t+e))-prof(Math.max(0,t-e)))*R,dx=-(Math.min(1,t+e)-Math.max(0,t-e))*L;
   for(const[a,v]of[[a0,0],[a1,1]]){P.push(...pt(t,a));const w=am+(a-am)*.62;const q=new T.Vector3(dr/-dx*1,-Math.cos(w),Math.sin(w)).normalize();N.push(q.x,q.y,q.z);U.push(t,(k+v)/NF);U1.push(t*48,k+v)}
   if(i<M){const q=b+i*2;I.push(q,q+1,q+2,q+1,q+3,q+2)}}b+=(M+1)*2}
 const ge=new T.BufferGeometry();ge.setAttribute('position',new T.Float32BufferAttribute(P,3));ge.setAttribute('normal',new T.Float32BufferAttribute(N,3));ge.setAttribute('uv',new T.Float32BufferAttribute(U,2));ge.setAttribute('uv1',new T.Float32BufferAttribute(U1,2));ge.setIndex(I);
 const bm=bump();bm.channel=1;const hullM=new T.MeshPhysicalMaterial({map,bumpMap:bm,bumpScale:1.0,metalness:.34,roughness:.46,clearcoat:.16,clearcoatRoughness:.36,envMapIntensity:1.05});
 const hull=new T.Mesh(ge,hullM);hull.castShadow=hull.receiveShadow=true;G.add(hull);
 const fb=bm.clone();fb.channel=0;fb.repeat.set(1/4.6,1/3.2);fb.needsUpdate=true;const cloth=new T.MeshPhysicalMaterial({color:0xa9adad,metalness:.5,roughness:.47,bumpMap:fb,bumpScale:1.2,clearcoat:.14,clearcoatRoughness:.4}),glass=new T.MeshPhysicalMaterial({color:0x0a0e11,metalness:0,roughness:.05,envMapIntensity:1.5,emissive:0xffb765,emissiveIntensity:0}),silver=new T.MeshStandardMaterial({color:0xa9adad,metalness:.55,roughness:.44}),dark=new T.MeshStandardMaterial({color:0x3a3f44,metalness:.6,roughness:.42}),red=new T.MeshPhysicalMaterial({color:0x5f150e,metalness:.12,roughness:.5,bumpMap:fb,bumpScale:1.2,clearcoat:.2,clearcoatRoughness:.35}),wood=new T.MeshStandardMaterial({color:0x4a2a17,roughness:.45}),brass=new T.MeshStandardMaterial({color:0xb98a3e,metalness:.95,roughness:.28});
 const win=glass;
 const add=(ge,m,p,r,par=G)=>{const o=new T.Mesh(ge,m);o.position.set(...p);if(r)o.rotation.set(...r);o.castShadow=o.receiveShadow=true;par.add(o);return o};
 // Leitwerk
 const fs=pts=>{const s=new T.Shape();pts.forEach(([x,y],i)=>i?s.lineTo(x,y):s.moveTo(x,y));return new T.ExtrudeGeometry(s,{depth:.5*gs,bevelEnabled:true,bevelThickness:.45*gs,bevelSize:.5*gs,bevelSegments:3}).translate(0,0,-.25*gs)};
 const X=t=>(.5-t)*L,fk=o.shape==='zyl'?1.36:o.shape==='verkl'?1.18:1;const fin=fs([[X(.765),prof(.765)*R-1],[X(.83),R*.98*fk],[X(.862),R*1.12*fk],[X(.915),R*1.16*fk],[X(.915),.08*R],[X(.86),prof(.86)*R-2]]),rud=fs([[X(.919),R*1.155*fk],[X(.953),R*1.04*fk],[X(.965),R*.8*fk],[X(.965),.17*R],[X(.919),.105*R]]);
 for(let i=0;i<4;i++){const h=new T.Group();h.rotation.x=i*Math.PI/2;G.add(h);add(fin,cloth,[0,0,0],null,h);const rg=new T.Group();rg.position.x=X(.917);h.add(rg);const m=add(rud,i%2?cloth:red,[-X(.917),0,0],null,rg);(G.userData.rud??=[]).push(rg);
  for(let j=0;j<5;j++)add(new T.BoxGeometry(.12,R*.9,.9*gs),silver,[X(.80+j*.026),R*.55,0],null,h);
  for(const s of[-1,1])add(new T.CylinderGeometry(.06,.06,R*1.2,5),dark,[X(.875),R*.55,s*.276*R],[s*.52,0,0],h)}
 // Führergondel mit Fahrgastraum
 const gx=X(gT),gy=-prof(gT)*R;const sh=new T.Shape();[[-15.5,2.4],[14.5,2.4],[16.2,.8],[16.4,-.6],[15,-2.1],[12.8,-2.75],[-12,-2.75],[-15.2,-1.6]].forEach(([x,y],i)=>i?sh.lineTo(x,y):sh.moveTo(x,y));
 const gon=new T.Group();gon.position.set(gx,gy-.7*gs,0);gon.scale.setScalar(gs);G.add(gon);add(new T.ExtrudeGeometry(sh,{depth:4.4,bevelEnabled:true,bevelThickness:.75,bevelSize:.5,bevelSegments:4}).translate(0,0,-2.2),silver,[0,0,0],null,gon);
 for(const s of[-1,1]){for(let i=0;i<17;i++){const x=13.4-i*1.62;add(new T.BoxGeometry(i<5?1.42:1.16,i<5?1.35:1.05,.08),win,[x,i<5?-.35:-.1,s*2.99],null,gon)}add(new T.BoxGeometry(27.5,.1,.14),dark,[0,-1.25,s*2.98],null,gon);add(new T.BoxGeometry(27.5,.08,.12),dark,[0,.7,s*2.98],null,gon)}
 for(let i=0;i<4;i++)add(new T.BoxGeometry(.08,1.35,1.02),win,[16.92-(Math.abs(i-1.5)>1?.12:0),-.3,-1.65+i*1.1],[0,0,-.1],gon);
 add(new T.SphereGeometry(1,20,12),dark,[4,-3.3,0],null,gon).scale.set(1.5,.75,1);
 for(const s of[-1,1])add(new T.CylinderGeometry(.05,.05,30,5),dark,[0,-2.3,s*3.2],[0,0,Math.PI/2],gon);
 {const fm=new T.MeshStandardMaterial({color:0x8d9192,metalness:.7,roughness:.35});for(const s of[-1,1]){for(let i=0;i<17;i++){const x=13.4-i*1.62,w=i<5?1.42:1.16,h=i<5?1.35:1.05,y=i<5?-.35:-.1;for(const q of[-1,1]){add(new T.BoxGeometry(.07,h+.14,.13),fm,[x+q*w/2,y,s*3.0],null,gon);add(new T.BoxGeometry(w+.1,.07,.13),fm,[x,y+q*h/2,s*3.0],null,gon)}add(new T.BoxGeometry(.04,h,.12),fm,[x,y,s*3.0],null,gon)}add(new T.BoxGeometry(1.05,2.25,.1),fm,[-13.2-.6,-.75,s*2.96],null,gon);add(new T.BoxGeometry(.6,.7,.12),win,[-13.8,-.15,s*2.99],null,gon);for(let i=0;i<9;i++)add(new T.CylinderGeometry(.035,.035,.45,5),dark,[-13+i*3.2,-2.5,s*3.1],[s*.9,0,0],gon)}for(let i=0;i<5;i++)add(new T.BoxGeometry(.09,1.5,.09),fm,[17.0-(Math.abs(i-2)>1?.12:0),-.3,-2.2+i*1.1],[0,0,-.1],gon);
 for(const z of[-1.1,1.1])add(new T.CylinderGeometry(.16,.2,1.5,10),dark,[-6,2.9,z],null,gon);
 const wire=(a,b,sg,r=.045)=>{const m=a.clone().lerp(b,.5);m.y-=sg;add(new T.TubeGeometry(new T.QuadraticBezierCurve3(a,m,b),18,r,5),dark,[0,0,0])};const V=(x,y,z)=>new T.Vector3(x,y,z);wire(V(gx-10*gs,gy-3.2*gs,.4),V(X(.52),-R-5.5*gs,.2),6*gs,.03);wire(V(gx-10*gs,gy-3.2*gs,-.4),V(X(.50),-R-6.5*gs,-.6),7*gs,.03);for(const s of[-1,1]){wire(V(X(.012),-1.6*gs,s*.6*gs),V(X(.075),-prof(.075)*R*.985,s*2.2*gs),1.1*gs,.07*gs);wire(V(X(.075),-prof(.075)*R*.985,s*2.2*gs),V(X(.14),-prof(.14)*R*.99,s*3*gs),1.0*gs,.07*gs)}}
 const lamp=new T.PointLight(0xffc27a,0,26,1.6);lamp.position.set(8,-3.4,0);gon.add(lamp);G.userData.lamp=lamp;
 // Motorgondeln
 const props=[],eng=[];const bl=new T.Shape();bl.moveTo(-.12,0);bl.bezierCurveTo(-.45,.9,-.4,2.4,-.1,3.1);bl.lineTo(.12,3.1);bl.bezierCurveTo(.3,2.2,.25,.9,.12,0);const bg=new T.ExtrudeGeometry(bl,{depth:.07,bevelEnabled:false});
 const disc=new T.MeshStandardMaterial({color:0x1d1f22,transparent:true,opacity:.13,side:T.DoubleSide,depthWrite:false});
 for(const[t,a]of SP){const r=prof(t)*R,A=a*deg;const e=new T.Group();const off=(a?2.7:3.2)*es/1;eng.push(e);e.scale.setScalar(es);e.position.set(X(t),-(r+off)*Math.cos(A),(r+off)*Math.sin(A));G.add(e);
  const body=new T.LatheGeometry([[0,-4.2],[.55,-3.9],[.95,-2.8],[1.12,-1],[1.12,1.2],[.95,2.9],[.6,3.7],[0,4]].map(q=>new T.Vector2(...q)),22);add(body,silver,[0,0,0],[0,0,-Math.PI/2],e);
  add(new T.CylinderGeometry(.62,.72,.5,20),dark,[3.75,0,0],[0,0,-Math.PI/2],e);for(const s of[-1,1])add(new T.BoxGeometry(1.7,.6,.06),win,[.8,.35,s*1.07],null,e).material=dark;
  const dir=new T.Vector3(0,Math.cos(A),-Math.sin(A)),sd=new T.Vector3(0,Math.sin(A),Math.cos(A));for(const x of[-2,2.1])for(const s of[-1,1]){const p0=new T.Vector3(x,0,0).addScaledVector(sd,s*.75),p1=new T.Vector3(x*1.35,0,0).addScaledVector(dir,off/es+.7).addScaledVector(sd,s*2.1);const l=p0.distanceTo(p1);const m=add(new T.CylinderGeometry(.075,.075,l,6),dark,p0.clone().lerp(p1,.5).toArray(),null,e);m.quaternion.setFromUnitVectors(new T.Vector3(0,1,0),p1.sub(p0).normalize())}
  const p=new T.Group();p.position.x=-4.45;e.add(p);add(bg,wood,[0,0,0],[0,Math.PI/2,0],p);add(bg,wood,[0,0,0],[Math.PI,Math.PI/2,0],p);add(new T.SphereGeometry(.3,12,8),brass,[0,0,0],null,p);const d=new T.Mesh(new T.CircleGeometry(3.1,36),disc);d.rotation.y=Math.PI/2;p.add(d);props.push(p)}
 // Halteseile, Bugkonus, Grat
 add(new T.SphereGeometry(1,20,14),dark,[X(.0)-.35,0,0]).scale.set(1.5*gs,gs,gs);
 for(let i=0;i<7;i++){const t=.24+i*.075;add(new T.BoxGeometry(1.1*gs,.5*gs,.8*gs),silver,[X(t),prof(t)*R+.12,0])}
 G.userData.props=props;
 // Innenraum, nur in der Gondelansicht sichtbar
 const I2=new T.Group();I2.position.set(gx+11.5*gs,gy-.7*gs,0);I2.scale.setScalar(gs);I2.visible=false;G.add(I2);
 const fr=(w,h,d,p,r,m=dark)=>add(new T.BoxGeometry(w,h,d),m,p,r,I2);
 for(const z of[-2.35,-1.4,-.47,.47,1.4,2.35])fr(.07,2.5,.055,[4.3,.15,z],[0,0,-.08]);fr(.1,.1,5,[4.37,1.38,0]);fr(.06,.05,5,[4.3,.62,0]);fr(.5,.10,5,[4.02,-.86,0],null,wood);fr(.12,.7,5,[3.8,-1.2,0],null,wood);
 for(const s of[-1,1]){fr(3.8,.10,.08,[2.4,1.36,s*2.42]);fr(3.8,.12,.12,[2.4,-.86,s*2.42],null,wood);for(let i=0;i<3;i++)fr(.07,2.3,.06,[3.3-i*1.15,.2,s*2.42])}
 const wh=new T.Group();wh.position.set(3.15,-.86,0);wh.rotation.y=Math.PI/2;I2.add(wh);add(new T.TorusGeometry(.40,.026,10,44),wood,[0,0,0],null,wh);add(new T.CylinderGeometry(.06,.06,.1,16),brass,[0,0,0],[Math.PI/2,0,0],wh);for(let i=0;i<4;i++)add(new T.CylinderGeometry(.013,.013,1.02,6),wood,[0,0,0],[0,0,i*Math.PI/4],wh);G.userData.wheel=wh;
 const il=new T.PointLight(0xffd9a8,9,7,1.6);il.position.set(1.2,1.1,0);I2.add(il);G.userData.gauges=[];for(const z of[-1.75,-1.2,1.2,1.75]){const q=new T.Group();q.position.set(3.72,-.72,z);q.rotation.set(0,-Math.PI/2,0);q.rotation.x=0;I2.add(q);add(new T.CylinderGeometry(.18,.18,.06,28),brass,[0,0,0],[Math.PI/2,0,0],q);const cv=document.createElement('canvas');cv.width=cv.height=128;const x=cv.getContext('2d');x.fillStyle='#ece7d8';x.fillRect(0,0,128,128);x.strokeStyle='#222';x.lineWidth=3;for(let i=0;i<=20;i++){const a=2.4+i*.225;x.beginPath();x.moveTo(64+Math.cos(a)*54,64+Math.sin(a)*54);x.lineTo(64+Math.cos(a)*(i%5?48:40),64+Math.sin(a)*(i%5?48:40));x.stroke()}const tx=new T.CanvasTexture(cv);tx.colorSpace=T.SRGBColorSpace;add(new T.CircleGeometry(.155,28),new T.MeshStandardMaterial({map:tx,roughness:.35}),[0,0,.034],null,q);const nd=add(new T.BoxGeometry(.012,.12,.006).translate(0,.05,0),red,[0,0,.042],null,q);G.userData.gauges.push(nd)}
 G.userData.inside=I2;G.userData.eye=new T.Vector3(gx+12.55*gs,gy-.42*gs,0);G.userData.win=win;G.userData.gon=gon;
 Object.assign(G.userData,{L,R,gs,hull,eng,prof,spots:SP});return G}
