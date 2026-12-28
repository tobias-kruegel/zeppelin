// Entwicklerseite: eine Szene allein ansehen, ohne das Spiel. ?hangar oder ?flug
import {createHangar} from './hangar/hangar.js';import {createFlight} from './flight/flight.js';
const p=new URLSearchParams(location.search),a=document.getElementById('a');const ships={klein:{L:128,R:6.2,shape:'zyl',name:'Bodensee',tag:'LZ 1',engines:2,kw:22,frame:'alu'},gross:{L:236,R:15.2,shape:'kanal',name:'Nordstern',tag:'LZ 41',engines:5,kw:405,frame:'dural'}};
const halls={holz:{id:'holz',L:140,D:14},stahl:{id:'stahl',L:185,D:20.5},gross:{id:'gross',L:250,D:33},riesig:{id:'riesig',L:330,D:52}};
if(p.has('hangar')){const h=createHangar(a,+(p.get('q')??2));h.set({hall:halls[p.get('hangar')||'gross'],design:p.get('schiff')==='leer'?null:ships[p.get('schiff')||'gross'],phase:p.get('phase')||'gerippe',t:+(p.get('t')||.7)});h.start();window.lab=h}
else{const f=await createFlight(a,console.log,+(p.get('q')??2));window.lab=f;f.run({title:'Probe',ship:ships[p.get('schiff')||'gross'],vmax:+(p.get('v')||32),weather:p.get('wetter')||'front',hour:+(p.get('uhr')||16),land:p.get('land')||'berge',dist:12000,cells:[{f:.3,o:200,r:1300,w:1},{f:.6,o:-1500,r:1200,w:.9}],wind:[2,1],kind:p.get('art')||'sturm',success:'ok',gas:'H2'})}
window.ready=true;
