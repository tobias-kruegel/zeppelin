import {render,canvas} from './pt.js';import {SZENEN} from './szenen.js';import {FLAECHEN} from './flaechen.js';import {FILM} from './taufe.js';import {belichte} from './kulissen.js';import {silbern} from '../src/flight/ship.js';
window.namen=()=>[...Object.keys(SZENEN),...Object.keys(FLAECHEN)];
window.bake=async(n,scale=1,time)=>{if(FLAECHEN[n])return{i:{},url:FLAECHEN[n]().toDataURL('image/webp',.82)};const s=SZENEN[n]();if(s.g)silbern(s.g,[.6,.68,.79],.5);const o={...s.o};o.w=Math.round(o.w*scale);o.h=Math.round(o.h*scale);if(time)o.time=time;const i=await (s.run?s.run(o):render(s.g,o));return{i,url:canvas().toDataURL('image/webp',o.q??.86)}};
window.film=()=>Object.fromEntries(Object.entries(FILM).map(([n,f])=>[n,f.dauer]));
window.filmbild=async(n,t,scale=1,time=3000)=>{const[k,o]=FILM[n].bild(t),s=belichte(k,o),q={...s.o,time,spp:4000,seed:Math.round(t*24)*977};q.w=Math.round(q.w*scale);q.h=Math.round(q.h*scale);const i=await render(s.g,q);k.g.traverse(m=>m.geometry?.dispose?.());return{i,url:canvas().toDataURL('image/webp',.95)}};
window.fertig=true;
