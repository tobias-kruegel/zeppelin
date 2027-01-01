// Viertel, die an gewachsenen Orten dazukommen: Fabrik, Kurpark und Hauptpost. Die Karte zeigt davon nur fertig gerechnete Bilder (karte.js).
import {V,T} from '../src/studio/kit.js';import {F,W,G,B} from '../src/ui/wahrzeichen.js';import {ST,laub,palmen,haeuser,STIL} from './stadtmodell.js';
const P=Math.PI,H=P/2,ring=(r,n,a,b,s)=>Array.from({length:n},()=>{const w=r()*2*P,q=a+r()*(b-a);return[Math.cos(w)*q,Math.sin(w)*q*.8,s*(.7+r()*.6)]});
const zeile=(k,r,n,x,z,dx,st='mitte')=>haeuser(k,Array.from({length:n},(_,i)=>[x+i*dx,z+(r()-.5)*.03,.24,.17+r()*.04,.2,0,r()]),STIL[st]);
export const WANDEL={
 fabrik(k,r){const v=r();
  // Zwei Hallen mit Sägedach, Kesselhaus, hohe Schlote, Gasbehälter und eine Zeile Arbeiterhäuser
  for(let h=0;h<2;h++){const z=-.55+h*.78,x=h?-.25:.1;B(k,1.75,.34,.62,W(0xa5644a,7,1),x,0,z);for(let i=0;i<5;i++){G(k,.62,.2,.33,F(0x6a7072,.6),x-.7+i*.35,.34,z,H);B(k,.02,.12,.54,F(0x9fb4b8,.2),x-.7+i*.35+.1,.36,z)}}
  B(k,.5,.62,.5,W(0x8e5340,3,2),1.15,0,.22);G(k,.54,.18,.54,F(0x565c5e),1.15,.62,.22);
  for(const[x,z,h]of[[1.02,-.35,1.95],[1.36,-.28,1.7],[-1.32,-.5,1.55]].slice(0,v<.35?2:3)){k.cyl(.055,.1,h,ST.brick,x,h/2,z);k.cyl(.066,.066,.08,F(0xd8cbb0),x,h-.12,z)}
  k.cyl(.33,.33,.42,F(0x6f7b7c,.5,.35),-1.42,.21,.35);k.cyl(.35,.35,.03,F(0x454c4e,.5),-1.42,.42,.35);for(let i=0;i<8;i++){const a=i*P/4;k.rod(V(-1.42+Math.cos(a)*.36,0,.35+Math.sin(a)*.36),V(-1.42+Math.cos(a)*.36,.56,.35+Math.sin(a)*.36),.012,F(0x3a4042))}
  for(let i=0;i<6;i++)k.put(new T.ConeGeometry(.13+r()*.06,.15,9),F(i%2?0x2c2b2a:0x7a6a55,1),.35+i*.17,.07,.98+(r()-.5)*.1);zeile(k,r,6,-1.35,1.12,.26);laub(k,ring(r,10,1.6,1.85,.09))},
 kur(k,r,palm){
  // Kurhaus mit Kuppel und Säulengang, Teich mit Springbrunnen, Alleen
  B(k,1.7,.42,.5,W(0xf0e8d4,8,2),0,0,-.55);B(k,.62,.56,.66,W(0xf4eedc,3,2),0,0,-.5);G(k,1.76,.14,.54,F(0x8a5a48),0,.42,-.55);
  const q=k.put(new T.SphereGeometry(.3,24,12,0,2*P,0,H),F(0x6ba08e,.5),0,.56,-.5);q.castShadow=true;k.cyl(.04,.04,.18,F(0xd9ac4a,.4,.5),0,.92,-.5);for(const s of[-1,1]){B(k,.34,.62,.42,W(0xf0e8d4,2,2),s*.92,0,-.52);k.put(new T.ConeGeometry(.3,.28,4),F(0x6ba08e,.5),s*.92,.76,-.52,0,P/4)}
  for(let i=0;i<13;i++)k.cyl(.02,.02,.24,ST.white,-.72+i*.12,.12,-.1);B(k,1.56,.04,.16,ST.white,0,.24,-.1);
  const wege=k.put(new T.CylinderGeometry(.74,.74,.012,32),F(0xd9cba6,1),0,.006,.52);wege.scale.z=.68;const t=k.put(new T.CylinderGeometry(.52,.52,.02,32),F(0x3f8399,.15),0,.012,.52);t.scale.z=.64;k.put(new T.ConeGeometry(.07,.4,10),F(0xeaf4f6,.3),0,.2,.52);
  for(const[x,z]of[[-1.15,.45],[1.2,.5]]){for(let i=0;i<6;i++){const a=i*P/3;k.cyl(.014,.014,.24,ST.white,x+Math.cos(a)*.17,.12,z+Math.sin(a)*.17)}k.put(new T.ConeGeometry(.25,.18,12),F(0x9a4636),x,.33,z)}
  const b=[...ring(r,palm?14:34,1.35,1.85,.13),...Array.from({length:9},(_,i)=>[-.96+i*.24,1.14,.08])].filter(p=>p[1]>-.2||Math.abs(p[0])>1.2);laub(k,b);if(palm)palmen(k,ring(r,11,1.05,1.7,.75).filter(p=>p[1]>-.1||Math.abs(p[0])>1.25))},
 post(k,r){
  // Hauptpost mit Uhrturm, Ladehof mit gelben Wagen, Telegrafenmasten mit Drähten
  B(k,1.7,.56,.62,W(0xd8b489,8,2),-.1,0,-.35);G(k,1.76,.2,.68,F(0x59605f),-.1,.56,-.35);for(const s of[-1,1]){B(k,.42,.64,.95,W(0xd8b489,2,2),-.1+s*.82,0,-.22);G(k,.98,.2,.46,F(0x59605f),-.1+s*.82,.64,-.22,H)}
  B(k,.36,1.25,.36,W(0xe2c8a0,2,4),-.1,0,-.05);B(k,.42,.07,.42,ST.white,-.1,1.22,-.05);k.put(new T.ConeGeometry(.3,.5,4),F(0x6ba08e,.5),-.1,1.53,-.05,0,P/4);k.cyl(.12,.12,.02,ST.white,-.1,1.05,.14,H,0,0);k.cyl(.095,.095,.022,F(0x2c3a44),-.1,1.05,.142,H,0,0);k.cyl(.08,.08,.024,ST.white,-.1,1.05,.144,H,0,0);
  const m=[[-1.6,.75],[-.55,1.05],[.55,1.05],[1.55,.7]],sp=[];for(const[x,z]of m){k.cyl(.022,.03,1.05,F(0x5b4430),x,.52,z);for(const y of[.78,.94]){B(k,.34,.03,.03,F(0x5b4430),x,y,z);sp.push([x,y+.04,z])}}for(let i=0;i<m.length-1;i++)for(const y of[.82,.98])for(const d of[-.13,.13])k.tube([[m[i][0]+d,y,m[i][1]],[(m[i][0]+m[i+1][0])/2+d,y-.08,(m[i][1]+m[i+1][1])/2],[m[i+1][0]+d,y,m[i+1][1]]],.007,F(0x2a2826),10);
  for(let i=0;i<5;i++){const x=-.95+i*.44+(r()-.5)*.08,z=.55+(i%2)*.14;B(k,.26,.16,.15,F(0xe0a92c,.6),x,.03,z);B(k,.08,.11,.14,F(0x2c3034),x+.17,.03,z)}zeile(k,r,4,-1.1,-1.02,.3);zeile(k,r,3,.45,-1.02,.3);laub(k,ring(r,12,1.65,1.9,.1))},
};
