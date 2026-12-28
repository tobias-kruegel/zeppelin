// Alle Klänge werden gerechnet, es gibt keine Tondateien
let ac=null,master,vol=.5,muted=false,drone=null;
const noiseBuf=()=>{const b=ac.createBuffer(1,ac.sampleRate*3,ac.sampleRate),d=b.getChannelData(0);let l=0;for(let i=0;i<d.length;i++){l=l*.97+(Math.random()*2-1)*.03;d[i]=l*9}return b};
let nb;
export function wake(){if(ac){if(ac.state==='suspended')ac.resume();return}try{ac=new AudioContext();master=ac.createGain();master.gain.value=muted?0:vol;master.connect(ac.destination);nb=noiseBuf()}catch{ac=null}}
export function setMuted(m){muted=m;if(ac)master.gain.setTargetAtTime(m?0:vol,ac.currentTime,.05)}
export const isMuted=()=>muted;
const env=(g,t,a,d,v)=>{g.gain.setValueAtTime(0,t);g.gain.linearRampToValueAtTime(v,t+a);g.gain.exponentialRampToValueAtTime(.0001,t+a+d)};
export function click(){if(!ac)return;const t=ac.currentTime,o=ac.createOscillator(),g=ac.createGain();o.frequency.setValueAtTime(420,t);o.frequency.exponentialRampToValueAtTime(180,t+.05);env(g,t,.002,.06,.05);o.connect(g).connect(master);o.start(t);o.stop(t+.1)}
export function chime(good=true){if(!ac)return;const t=ac.currentTime;(good?[392,494,587]:[330,294,220]).forEach((f,i)=>{const o=ac.createOscillator(),g=ac.createGain();o.type='triangle';o.frequency.value=f;env(g,t+i*.11,.01,.7,.07);o.connect(g).connect(master);o.start(t+i*.11);o.stop(t+i*.11+.8)})}
export function hammer(){if(!ac)return;const t=ac.currentTime,p=.5+Math.random()*.6;for(const f of[1730,2590,3910]){const o=ac.createOscillator(),g=ac.createGain();o.frequency.value=f*p;env(g,t,.001,.16+Math.random()*.2,.008);o.connect(g).connect(master);o.start(t);o.stop(t+.5)}}
export function thunder(far=1){if(!ac)return;const t=ac.currentTime+far*1.2,s=ac.createBufferSource(),f=ac.createBiquadFilter(),g=ac.createGain();s.buffer=nb;f.type='lowpass';f.frequency.setValueAtTime(900/(1+far),t);f.frequency.exponentialRampToValueAtTime(70,t+2.2);env(g,t,.03,2.6,.9/(1+far));s.connect(f).connect(g).connect(master);s.start(t);s.stop(t+2.9)}
/** Motoren und Wind während des Flugs */
export function flightSound(on){if(!ac)return;if(on&&!drone){const g=ac.createGain();g.gain.value=0;const f=ac.createBiquadFilter();f.type='lowpass';f.frequency.value=210;const os=[41,41.7,62.3,83].map((h,i)=>{const o=ac.createOscillator();o.type=i<2?'sawtooth':'triangle';o.frequency.value=h;o.connect(f);o.start();return o});f.connect(g).connect(master);const w=ac.createBufferSource();w.buffer=nb;w.loop=true;const wf=ac.createBiquadFilter();wf.type='bandpass';wf.frequency.value=420;wf.Q.value=.5;const wg=ac.createGain();wg.gain.value=0;w.connect(wf).connect(wg).connect(master);w.start();drone={g,os,w,wg,wf}}
 else if(!on&&drone){const d=drone;drone=null;d.g.gain.setTargetAtTime(0,ac.currentTime,.2);d.wg.gain.setTargetAtTime(0,ac.currentTime,.2);setTimeout(()=>{d.os.forEach(o=>o.stop());d.w.stop()},1200)}}
export function flightTune(thr,wind,inside){if(!drone)return;const t=ac.currentTime;drone.g.gain.setTargetAtTime((.03+.13*thr)*(inside?.7:1),t,.3);drone.os.forEach((o,i)=>o.frequency.setTargetAtTime([41,41.7,62.3,83][i]*(.7+.5*thr),t,.4));drone.wg.gain.setTargetAtTime(.05+.35*wind,t,.3);drone.wf.frequency.setTargetAtTime(300+700*wind,t,.4)}
