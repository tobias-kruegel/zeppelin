import {render,canvas} from './pt.js';import {SZENEN} from './szenen.js';import {FLAECHEN} from './flaechen.js';
window.namen=()=>[...Object.keys(SZENEN),...Object.keys(FLAECHEN)];
window.bake=async(n,scale=1,time)=>{if(FLAECHEN[n])return{i:{},url:FLAECHEN[n]().toDataURL('image/webp',.82)};const s=SZENEN[n]();const o={...s.o};o.w=Math.round(o.w*scale);o.h=Math.round(o.h*scale);if(time)o.time=time;const i=await (s.run?s.run(o):render(s.g,o));return{i,url:canvas().toDataURL('image/webp',o.q??.86)}};
window.fertig=true;
