// Writes the tapes for Snow and Maple, both original: node tapes-more.mjs snow|maple out.wav
import fs from 'fs'
const [which,file]=process.argv.slice(2),SNOW=which==='snow'
const SR=24000,BPM=SNOW?84:72,PER=SNOW?3:4,BARS=SNOW?64:40,BEAT=Math.round(SR*60/BPM),BAR=BEAT*PER,N=BAR*BARS,TAU=2*Math.PI,SEC=60/BPM
let seed=SNOW?31:47;const rnd=()=>{seed=(seed*1664525+1013904223)>>>0;return seed/4294967296},hum=a=>(rnd()*2-1)*a
const bus=()=>[new Float32Array(N),new Float32Array(N)],hz=m=>440*2**((m-69)/12)
const keys=bus(),bass=bus(),lead=bus(),wind=bus(),drum=bus(),air=bus(),pad=bus()
// every note is written around the end of the loop, so its tail rings into the start
const put=(b,at,len,pan,f)=>{const s=Math.round(at),l=Math.cos((pan+1)*Math.PI/4),r=Math.sin((pan+1)*Math.PI/4);for(let i=0;i<len;i++){const v=f(i/SR,i),k=(((s+i)%N)+N)%N;b[0][k]+=v*l;b[1][k]+=v*r}}
const rel=(t,d,r)=>t>d?Math.max(0,1-(t-d)/r):1
// ---- instruments
const felt=(at,m,dur,vel,pan)=>{const f=hz(m),tau=1.9*2**((60-m)/24);put(keys,at,(dur+.35)*SR|0,pan,t=>{const a=Math.min(1,t/.009)*Math.exp(-t/tau)*rel(t,dur,.35),b=Math.exp(-t/.35);return vel*a*(Math.sin(TAU*f*t)+(.18+.3*b)*Math.sin(TAU*2.002*f*t)+.16*b*Math.sin(TAU*3.006*f*t)+.05*b*Math.sin(TAU*4.02*f*t))})}
const musicBox=(at,m,vel,pan)=>{const f=hz(m),tau=1.5*2**((76-m)/26);put(lead,at,3.4*SR|0,pan,t=>vel*Math.min(1,t/.0015)*Math.max(0,1-t/3.4)*(Math.exp(-t/tau)*Math.sin(TAU*f*t)+.3*Math.exp(-t/(tau*.45))*Math.sin(TAU*2.004*f*t)+.2*Math.exp(-t/.12)*Math.sin(TAU*Math.min(5.42*f,10500)*t)+.1*Math.exp(-t/.02)*Math.sin(TAU*3100*t)))}
const strings=(at,m,dur,vel,pan)=>{const f=hz(m),p=rnd()*9;put(pad,at,(dur+1.2)*SR|0,pan,t=>{const a=Math.min(1,t/.9)*rel(t,dur,1.2);let v=0;for(const d of [.997,1,1.0035])for(let h=1;h<5;h++)v+=Math.sin(TAU*f*d*h*t+p*h)/(h*h*.9);return vel*a*v})}
// a plucked string: a burst of noise going round a delay line that dulls it (Karplus-Strong)
const pluck=(b,at,m,vel,pan,{bright=.5,decay=.996,len=2.6,bend=0}={})=>{const f=hz(m),P=SR/f,L=Math.ceil(P)+2,q=new Float32Array(L);let y=0;for(let i=0;i<L;i++){y+=bright*((rnd()*2-1)-y);q[i]=y}
 let mean=0;for(const v of q)mean+=v/L;for(let i=0;i<L;i++)q[i]-=mean
 let w=0,last=0;const out=new Float32Array(len*SR|0);for(let i=0;i<out.length;i++){const t=i/SR,d=P*2**(-bend*Math.sin(Math.min(1,Math.max(0,(t-.12)/.4))*Math.PI)/12)-.5,p=(w-d+L*4)%L,j=Math.floor(p),x=q[j]*(1-(p-j))+q[(j+1)%L]*(p-j),z=decay*(.5*x+.5*last);last=x;q[w]=i<P?q[w]:z;out[i]=q[w];w=(w+1)%L}
 let e=0;for(let i=0;i<2400;i++)e+=out[i]**2;let top=0;for(const v of out)top=Math.max(top,Math.abs(v));const g=Math.min(.3/Math.sqrt(e/2400+1e-9),.95/top);put(b,at,out.length,pan,(t,i)=>vel*g*out[i]*Math.min(1,t/.005)*Math.min(1,(len-t)/.3))}
const flute=(at,m,dur,vel,scoop,vib)=>{const f=hz(m);let ph=0,n1=0,n2=0;put(wind,at,(dur+.22)*SR|0,-.15,t=>{const sw=vib?Math.min(1,Math.max(0,(t-.45)/.7)):0,wob=Math.sin(TAU*(4.1+.5*sw)*t);ph+=TAU*f*2**((-scoop*Math.exp(-((t/.09)**2))+.16*sw*wob)/12)/SR
 const a=(1-Math.exp(-t/.06))*(.8+.2*Math.exp(-t/.5))*(1+.16*sw*wob)*rel(t,dur,.22)**1.4,w=rnd()*2-1;n1+=.42*(w-n1);n2+=.16*(n1-n2)
 return vel*a*(Math.sin(ph)+.24*Math.sin(2*ph+.4)+.1*Math.sin(3*ph)+(.2+.6*Math.exp(-t/.06))*(n1-n2))})}
const low=(at,m,dur,vel)=>{const f=hz(m);put(bass,at,(dur+.1)*SR|0,0,t=>vel*Math.min(1,t/.014)*Math.exp(-t/1.7)*rel(t,dur,.1)*(Math.sin(TAU*f*t)+.26*Math.sin(TAU*2*f*t)+.07*Math.sin(TAU*3*f*t)))}
const kick=(at,v)=>put(drum,at,.32*SR|0,0,t=>v*Math.exp(-t/.09)*Math.sin(TAU*(48*t+(1-Math.exp(-t*38))*1.9))*Math.min(1,t/.002))
const brush=(at,v)=>{let l=0,h=0;put(drum,at,.3*SR|0,.08,t=>{const w=rnd()*2-1;l+=.42*(w-l);h+=.12*(l-h);return v*(l-h)*Math.min(1,t/.012)*Math.exp(-t/.085)})}
const rim=(at,v)=>put(drum,at,.08*SR|0,-.12,t=>v*Math.exp(-t/.013)*(Math.sin(TAU*1180*t)+.7*Math.sin(TAU*1730*t)+.4*(rnd()*2-1)))
const shaker=(at,v)=>{let l=0;put(drum,at,.1*SR|0,.3,t=>{const w=rnd()*2-1;l+=.5*(w-l);return v*(w-l)*Math.min(1,t/.012)*Math.exp(-t/.026)})}
const sleigh=(at,v)=>{const fs=[4310,5170,5890,6730,7420].map(f=>f*(1+hum(.01)));put(drum,at,.34*SR|0,.34,t=>{let x=0;for(const f of fs)x+=Math.sin(TAU*f*t);return v*x*.3*(Math.exp(-t/.07)+.5*Math.max(0,1-Math.abs(t-.09)/.03)*.6)*Math.min(1,t/.004)*Math.min(1,(.34-t)/.05)})}
const bowl=(at,m,v)=>{const f=hz(m);put(air,at,7*SR|0,.1,t=>v*Math.min(1,t/.02)*Math.max(0,1-t/7)*(Math.exp(-t/2.6)*Math.sin(TAU*f*t)+.45*Math.exp(-t/1.5)*Math.sin(TAU*2.74*f*t+.5*Math.sin(TAU*1.3*t))+.2*Math.exp(-t/.7)*Math.sin(TAU*5.2*f*t)))}
let form;const LOG=[]
if(SNOW){
 // ---- a slow waltz in F: music box over felt piano, sleigh bells far off, a fire close by
 const C={F:[[57,60,64,67],41],Dm:[[57,60,64,65],38],Bb:[[57,58,62,65],46],C:[[55,58,62,64],36],Am:[[55,60,64,67],45],Gm:[[53,58,62,65],43],Cs:[[55,58,60,65],36],Fm:[[56,58,62,65],46]}
 const A=['F','Dm','Bb','C','F','Am','Gm','Cs'],B=['Bb','Am','Gm','C','Bb','Fm','F','Cs'];form=[...A,...A,...A,...B,...A,...A,...B,...A]
 // [bar, eighth, note, length in eighths]
 const a1=[[0,0,84,2],[0,2,81,1],[0,3,79,3],[1,1,77,1],[1,2,76,1],[1,3,81,3],[2,0,77,2],[2,2,74,1],[2,3,82,2],[2,5,81,1],[3,0,79,4],[3,5,76,1],[4,0,84,2],[4,2,88,1],[4,3,86,2],[4,5,84,1],[5,0,79,3],[5,4,84,1],[5,5,83-2,1],[6,0,82,2],[6,2,81,1],[6,3,77,2],[6,5,74,1],[7,0,77,3],[7,3,76,3]]
 const b1=[[0,0,86,3],[0,3,82,2],[0,5,81,1],[1,0,84,4],[1,5,79,1],[2,0,82,2],[2,2,77,1],[2,3,74,3],[3,0,76,2],[3,2,79,1],[3,3,82,3],[4,0,81,2],[4,2,86,1],[4,3,89,3],[5,0,86,2],[5,2,82,1],[5,3,80,3],[6,0,79,3],[6,3,81,2],[6,5,84,1],[7,0,82,2],[7,2,79,1],[7,3,77,3]]
 const sw=e=>e*BEAT/2+(e%2?BEAT*.07:0),sing=(at,ph,v,skip=()=>false,up=0)=>ph.forEach((n,i)=>{if(!skip(i))musicBox((at+n[0])*BAR+sw(n[1])+hum(170),n[2]+up,v+hum(.018),.18+hum(.12))})
 form.forEach((c,b)=>{const [v,root]=C[c],t0=b*BAR,play=b>=8&&b<60
  v.forEach((m,i)=>{felt(t0+BEAT+i*.009*SR+hum(90),m,.8,.12+hum(.015),-.4+i*.2);felt(t0+2*BEAT+i*.011*SR+hum(110),m,.75,.095+hum(.015),-.4+i*.2)})
  if(b>=4)low(t0,root+(root<40?12:0),1.35,.36);felt(t0+hum(60),root+12,1.6,.13,-.2)
  if(b>=16&&b<62)v.slice(1).forEach((m,i)=>strings(t0,m,BAR/SR*.96,.018,i*.5-.5))
  if(play){kick(t0,.62);if(b%4===3)kick(t0+2.5*BEAT,.3);brush(t0+BEAT+.01*SR,.62);brush(t0+2*BEAT+.012*SR,.5)}
  if(b>=8&&b<62)for(let s=0;s<3;s++){sleigh(t0+s*BEAT+hum(90),s?.05:.075);if(b%2)sleigh(t0+(s+.55)*BEAT+hum(90),.026)}})
 const note=(at,ph)=>ph.forEach(n=>LOG.push([at+n[0],n[2],n[3]*SEC/2,C[form[at+n[0]]][0]]));[8,16,24,32,40,48,56].forEach(b=>note(b,b===24||b===48?b1:a1));note(0,[[0,0,81,3],[1,3,77,3],[2,0,74,3],[3,3,76,3],[4,0,81,3],[5,3,79,3],[6,0,74,3],[7,0,77,4]])
 sing(8,a1,.2);sing(16,a1,.2,i=>i===11||i===17);sing(24,b1,.21);sing(32,a1,.15,i=>i%4===3);sing(40,a1,.2);sing(48,b1,.21);sing(56,a1,.17,i=>i>12&&i%3===1)
 // a second music box an octave down, answering in thirds of the bar
 sing(40,a1,.075,i=>i%2===1,-12);sing(48,b1,.075,i=>i%2===1,-12);sing(0,[[0,0,81,3],[1,3,77,3],[2,0,74,3],[3,3,76,3],[4,0,81,3],[5,3,79,3],[6,0,74,3],[7,0,77,4]],.13)
 // the fire: pops in little runs over a low, slow breath
 for(let i=0;i<330;i++){const at=rnd()*N,p=hum(.6),k=1+(rnd()*4|0);for(let j=0;j<k;j++){const v=.02+.13*rnd()**4,f=rnd()*1800+900;put(air,at+j*rnd()*.05*SR,150,p,t=>v*Math.exp(-t*1100)*((rnd()*2-1)+.6*Math.sin(TAU*f*t)))}}
 let l=0,r=0;for(let i=0;i<N;i++){l+=.03*((rnd()*2-1)-l);r+=.03*((rnd()*2-1)-r);const b=.05*(1+.4*Math.sin(TAU*i/N*23)+.3*Math.sin(TAU*i/N*57));air[0][i]+=l*b;air[1][i]+=r*b}
}else{
 // ---- D minor, koto and nylon strings, a bamboo flute answering across the water
 const C={Dm:[[50,57,60,64,65],38],Bb:[[50,57,62,65,69],46],F:[[53,57,60,64,67],41],C:[[52,55,60,62,67],36],Gm:[[50,55,58,65,69],43],Am:[[52,57,60,64,67],45],As:[[52,57,62,64,67],45]}
 const A=['Dm','Bb','F','C'],A2=['Dm','Bb','Gm','As'],B=['Gm','Am','Bb','F','Gm','Dm','Bb','As'];form=[...A,...A,...A2,...B,...A,...A2,...A,...A2,...A]
 if(form.length!==BARS)throw Error('bars')
 const sw=s=>s*BEAT/4+(s%2?BEAT*.045:0)
 const PICK=[[0,0],[3,2],[6,3],[8,1],[10,4],[13,2]],PICK2=[[0,0],[2,2],[6,4],[8,1],[11,3],[14,2]]
 form.forEach((c,b)=>{const [v,root]=C[c],t0=b*BAR,play=b>=4&&b<38
  for(const [s,i] of b%2?PICK2:PICK)pluck(keys,t0+sw(s)+hum(140),v[i],(s?.26:.34)+hum(.04),-.45+i*.16,{bright:.3,decay:.9955})
  if(b>=2){low(t0,root+(root<40?12:0),1.7,.36);low(t0+sw(10),b%2?root+(root<40?19:7):root+(root<40?12:0),.9,.27)}
  if(b>=8&&b<38)[v[2],v[3],v[4]].forEach((m,i)=>strings(t0,m,BAR/SR*.95,.0125,i*.5-.5))
  if(play){kick(t0,.72);kick(t0+sw(10),.45);if(b%4===3)kick(t0+sw(7),.3);rim(t0+sw(4)+.01*SR,.15);rim(t0+sw(12)+.012*SR,.16);if(b%4===1)rim(t0+sw(15),.06)
   for(let s=0;s<16;s+=2)shaker(t0+sw(s)+hum(90),(s%4===2?.15:.08)+hum(.02))}
  if(b%8===0)bowl(t0,62,.09)})
 // koto: [bar, sixteenth, note, bend in semitones]
 const k1=[[0,0,74],[0,3,77],[0,6,81],[0,8,79],[0,11,77],[0,14,74],[1,2,72],[1,4,74,.9],[1,10,69],[1,13,72],[2,0,77],[2,3,76],[2,6,72],[2,8,69,.9],[2,14,67],[3,2,72],[3,4,74],[3,6,76],[3,8,79,1]]
 const k2=[[0,0,81],[0,3,79],[0,6,77],[0,8,74,.9],[0,14,77],[1,2,81],[1,4,82],[1,8,81],[1,11,77],[2,0,79],[2,3,77],[2,6,74],[2,8,70],[2,11,74],[3,0,76,1],[3,6,74],[3,8,69]]
 const koto=(at,ph,v,skip=()=>false)=>ph.forEach(([b,s,m,bend],i)=>{if(skip(i))return;LOG.push([at+b,m,.5,C[form[at+b]][0]]);const t=(at+b)*BAR+sw(s)+hum(130);pluck(lead,t,m,v+hum(.03),.22,{bright:.42,decay:.9985,len:2.9,bend:bend??0});if(i%6===0)pluck(lead,t-.045*SR,m-12,v*.45,.1,{bright:.6})})
 koto(4,k1,.36);koto(8,k2,.36);koto(20,k1,.34,i=>i%5===4);koto(24,k2,.36);koto(28,k1,.36);koto(36,k1,.3,i=>i%3===2)
 // a run down the strings into each new part
 for(const b of [12,28])[86,84,81,79,77,74,72,69].forEach((m,i)=>pluck(lead,b*BAR-(8-i)*BEAT/8*1.1,m,.13+i*.013,.3-i*.05,{bright:.65,len:1.8}))
 // flute: [bar, sixteenth, note, sixteenths, scoop, vibrato]
 const f1=[[0,0,74,6,1,0],[0,6,77,3,0,0],[0,9,79,6,0,1],[1,0,76,9,.8,1],[1,10,72,4,0,0],[2,0,74,5,.8,0],[2,5,77,3,0,0],[2,8,81,8,1,1],[3,2,79,3,0,0],[3,5,77,9,.6,1],[4,0,82,6,1,1],[4,7,79,3,0,0],[4,10,77,5,0,0],[5,0,76,3,0,0],[5,3,74,11,.8,1],[6,0,77,4,.6,0],[6,4,74,3,0,0],[6,8,72,7,.6,1],[7,0,74,4,0,0],[7,4,76,10,1,1]]
 const f2=[[1,8,69,7,.8,1],[3,8,67,3,0,0],[3,11,72,5,.6,0],[5,8,74,7,.8,1],[7,6,69,9,1,1]]
 const blow=(at,ph,v)=>ph.forEach(([b,s,m,l,sc,vb])=>LOG.push([at+b,m,l*SEC/4,C[form[at+b]][0]])&&flute((at+b)*BAR+sw(s)+.02*SR,m,l*SEC/4*.97,v,sc,vb))
 blow(12,f1,.17);blow(4,f2,.1);blow(24,f2,.11);blow(32,[[0,0,81,9,1,1],[0,10,79,5,0,0],[1,0,77,11,.8,1],[2,0,76,5,.6,0],[2,6,72,8,0,1],[3,0,74,4,0,0],[3,4,72,10,.8,1]],.15)
 // a stream, and crickets at the edge of hearing
 let l=0,r=0,l2=0,r2=0;for(let i=0;i<N;i++){l+=.16*((rnd()*2-1)-l);r+=.16*((rnd()*2-1)-r);l2+=.04*(l-l2);r2+=.04*(r-r2);const b=.021*(1+.35*Math.sin(TAU*i/N*19)+.25*Math.sin(TAU*i/N*47+1));air[0][i]+=(l-l2)*b;air[1][i]+=(r-r2)*b}
 for(const [f,p,gap,v] of [[4150,-.7,1.37,.0055],[4480,.75,1.83,.0045]])for(let t=0;t<N/SR-1;t+=gap*(1+hum(.12)))for(let k=0;k<3;k++)put(air,(t+k*.052)*SR,.04*SR|0,p,x=>v*Math.sin(Math.PI*x/.04)*Math.sin(TAU*f*x))
}
// a little dust on the tape
for(let i=0;i<260;i++){const v=.008+.03*rnd()**5,p=hum(.9);put(air,rnd()*N,40,p,t=>v*Math.exp(-t*2600)*(rnd()*2-1)*2)}
// filters and echo run twice round the loop, so the seam is already in its steady state
const lp=(b,fc)=>{const k=1-Math.exp(-TAU*fc/SR);for(const x of b){let a=0,c=0;for(let p=0;p<2;p++)for(let i=0;i<N;i++){a+=k*(x[i]-a);c+=k*(a-c);if(p)x[i]=c}}}
const hp=(b,fc)=>{const k=1-Math.exp(-TAU*fc/SR);for(const x of b){let a=0;for(let p=0;p<2;p++)for(let i=0;i<N;i++){a+=k*(x[i]-a);if(p)x[i]-=a}}}
lp(keys,SNOW?1900:2100);lp(lead,SNOW?4200:2500);lp(bass,650);lp(drum,SNOW?6500:5000);lp(wind,2800);hp(wind,180);lp(pad,1100);hp(keys,90)
const D=Math.round(BEAT*(SNOW?1:.75)),e=bus();for(let p=0;p<2;p++)for(let i=0;i<N;i++){const j=(i-D+N)%N;for(const c of [0,1])e[c][i]=.7*(lead[c][j]+wind[c][j])+.4*e[1-c][j]}
lp(e,1900)
// a small room: four short echoes that feed one another
const room=bus();{const L=[1123,1481,1777,2099],q=L.map(n=>new Float32Array(n)),w=[0,0,0,0],d=[0,0,0,0];for(let p=0;p<2;p++)for(let i=0;i<N;i++){const x=.25*(keys[0][i]+keys[1][i]+(SNOW?1.2:2)*(lead[0][i]+lead[1][i]+wind[0][i]+wind[1][i]));const o=q.map((a,k)=>a[w[k]]),s=(o[0]+o[1]+o[2]+o[3])/2;for(let k=0;k<4;k++){d[k]+=.45*(o[k]-s-d[k]);q[k][w[k]]=x+.86*d[k];w[k]=(w[k]+1)%L[k]}if(p){room[0][i]=o[0]+o[2];room[1][i]=o[1]+o[3]}}}
const mix=bus(),on=SNOW?[8,60]:[4,38]
for(let i=0;i<N;i++){const b=i/BAR|0,t=i%BAR/BEAT,d=b>=on[0]&&b<on[1]?1-.14*Math.exp(-t*2.6):1;for(const c of [0,1])mix[c][i]=d*(keys[c][i]*(SNOW?1.15:1.9)+bass[c][i]*(SNOW?.6:.55)+pad[c][i])+lead[c][i]*(SNOW?1.05:3)+wind[c][i]*1.15+e[c][i]*.36+room[c][i]*.2+drum[c][i]*.55+air[c][i]}
// tape wow and flutter: whole numbers of cycles per loop
const out=bus();for(let i=0;i<N;i++){const p=i+SR*(.0009*Math.sin(TAU*i/N*67)+.0001*Math.sin(TAU*i/N*823))+N,j=Math.floor(p),f=p-j;for(const c of [0,1])out[c][i]=mix[c][j%N]*(1-f)+mix[c][(j+1)%N]*f}
hp(out,32)
// as loud as the Neon tape to the ear, so switching looks doesn't jump
let sq=0;for(const c of [0,1])for(const v of out[c])sq+=v*v;const drive=.2/Math.sqrt(sq/2/N);sq=0;let pk=0
for(const c of [0,1])for(let i=0;i<N;i++){out[c][i]=Math.tanh(out[c][i]*drive);sq+=out[c][i]**2}
const g=10**((+(process.argv[4]??-15.5))/20)/Math.sqrt(sq/2/N);for(const c of [0,1])for(const v of out[c])pk=Math.max(pk,Math.abs(v*g))
const buf=Buffer.alloc(44+N*4);buf.write('RIFF',0);buf.writeUInt32LE(36+N*4,4);buf.write('WAVEfmt ',8);buf.writeUInt32LE(16,16);buf.writeUInt16LE(1,20);buf.writeUInt16LE(2,22);buf.writeUInt32LE(SR,24);buf.writeUInt32LE(SR*4,28);buf.writeUInt16LE(4,32);buf.writeUInt16LE(16,34);buf.write('data',36);buf.writeUInt32LE(N*4,40)
for(let i=0;i<N;i++)for(const c of [0,1])buf.writeInt16LE(Math.max(-32767,Math.min(32767,Math.round(out[c][i]*g*32767+rnd()-.5))),44+i*4+c*2)
fs.writeFileSync(file,buf)
const db=(b,a,z)=>{let s=0;for(let i=a;i<z;i++)s+=b[0][i]**2;return (10*Math.log10(s/(z-a)+1e-12)).toFixed(0)}
let step=0,at=0;for(let i=1;i<N;i++){const v=Math.abs(out[0][i]-out[0][i-1]);if(v>step){step=v;at=i}}
console.log(which,'seconds',(N/SR).toFixed(1),'MB',(buf.length/1e6).toFixed(1),'peak dB',(20*Math.log10(pk)).toFixed(1),'seam step',(Math.abs(out[0][0]-out[0][N-1])*g).toFixed(4),'largest',(step*g).toFixed(3),'at',(at/SR).toFixed(1)+'s')
console.log(' level by 4 bars',Array.from({length:BARS/4},(_,i)=>db(out,i*4*BAR,(i+1)*4*BAR)).join(' '),'| parts',Object.entries({keys,bass,lead,wind,drum,pad,air,room}).map(([k,b])=>k+' '+db(b,12*BAR,28*BAR)).join(', '))
if(process.env.CHECK){const N12='C C# D D# E F F# G G# A A# B'.split(' ');for(const [b,m,len,chord] of LOG)if(len>.35&&chord.some(c=>((m-c)%12+12)%12===1))console.log(' rub: bar',b,N12[m%12]+(m/12-1|0),'over',chord.map(c=>N12[c%12]).join(' '),len.toFixed(2)+'s')}
