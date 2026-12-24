// Writes an original lo-fi loop: node tape-neon.mjs out.wav
import fs from 'fs'
const SR=24000,BPM=75,BEAT=SR*60/BPM,BAR=BEAT*4,BARS=48,N=BAR*BARS,TAU=2*Math.PI
let seed=77;const rnd=()=>{seed=(seed*1664525+1013904223)>>>0;return seed/4294967296},hum=a=>(rnd()*2-1)*a
const bus=()=>[new Float32Array(N),new Float32Array(N)]
const keys=bus(),bass=bus(),lead=bus(),drum=bus(),dust=bus(),sax=bus()
const hz=m=>440*2**((m-69)/12)
// every note is written around the end of the loop, so its tail rings into the start
const put=(b,at,len,pan,f)=>{const s=Math.round(at),l=Math.cos((pan+1)*Math.PI/4),r=Math.sin((pan+1)*Math.PI/4);for(let i=0;i<len;i++){const v=f(i/SR,i),k=(((s+i)%N)+N)%N;b[0][k]+=v*l;b[1][k]+=v*r}}
const swing=s=>s*BEAT/4+(s%2?BEAT/4*.2:0)
const rhodes=(b,at,m,dur,vel,pan=0)=>{const f=hz(m),rel=.28,tau=2.4*2**((60-m)/24),n=(dur+rel)*SR|0;put(b,at,n,pan,t=>{const a=Math.min(1,t/.006)*Math.exp(-t/tau)*(t>dur?Math.max(0,1-(t-dur)/rel):1),k=(1.1*vel+.25)*Math.exp(-t/.7);return vel*a*(Math.sin(TAU*f*t+k*Math.sin(TAU*f*t))+.1*Math.exp(-t/.09)*Math.sin(TAU*f*7*t))})}
const bs=(at,m,dur,vel)=>{const f=hz(m);put(bass,at,(dur+.08)*SR|0,0,t=>vel*Math.min(1,t/.012)*Math.exp(-t/1.6)*(t>dur?Math.max(0,1-(t-dur)/.08):1)*(Math.sin(TAU*f*t)+.28*Math.sin(TAU*2*f*t)+.08*Math.sin(TAU*3*f*t)))}
const kick=(at,v)=>put(drum,at,.32*SR|0,0,t=>v*Math.exp(-t/.09)*Math.sin(TAU*(48*t+(1-Math.exp(-t*38))*2.1))*Math.min(1,t/.002))
const snare=(at,v)=>{let l=0,h=0;put(drum,at,.26*SR|0,.05,t=>{const w=rnd()*2-1;l+=.42*(w-l);h+=.09*(l-h);return v*(1.15*(l-h)*Math.exp(-t/.065)+.42*Math.sin(TAU*185*t)*Math.exp(-t/.045))})}
const hat=(at,v,open)=>{let l=0;put(drum,at,(open?.2:.07)*SR|0,.28,t=>{const w=rnd()*2-1;l+=.5*(w-l);return v*(w-l)*Math.exp(-t/(open?.06:.018))})}
const C={Dm:[[53,57,60,64],38],G:[[53,57,59,64],43],C:[[52,55,59,62],36],Am:[[55,59,60,64],45],F:[[57,60,64,67],41],Em:[[55,59,62,67],40],Gs:[[53,57,60,62],43],E:[[56,59,62,65],40]}
const A=['Dm','G','C','Am'],B=['F','Em','Dm','Gs','F','Em','Dm','E'],form=[...A,...A,...A,...A,...B,...A,...A,...B,...A,...A]
// melody phrases: [bar, sixteenth, note, length in sixteenths]
const M1=[[0,2,76,3],[0,6,74,2],[0,8,72,6],[1,4,71,2],[1,6,69,2],[1,8,67,7],[2,2,71,3],[2,6,74,8],[3,8,72,2],[3,10,71,2],[3,12,69,4],[4,2,76,3],[4,6,79,2],[4,8,76,6],[5,6,74,2],[5,8,71,7],[6,4,74,2],[6,6,76,8],[7,8,72,3],[7,12,69,4]]
const M2=[[0,0,79,6],[0,8,76,3],[0,12,72,4],[1,4,74,3],[1,8,71,7],[2,2,72,3],[2,6,76,3],[2,10,74,6],[3,6,72,2],[3,8,69,7],[4,0,79,4],[4,6,81,3],[4,10,79,6],[5,4,78-2,3],[5,8,74,7],[6,2,72,3],[6,6,74,3],[6,10,77,6],[7,4,74,3],[7,8,71,7]]
form.forEach((c,b)=>{const [v,root]=C[c],t0=b*BAR,drums=b>=4&&b<46,full=b>=8&&b<46
 v.forEach((m,i)=>rhodes(keys,t0+i*.011*SR+hum(60),m,2.05,.2+hum(.02),-.35+i*.23))
 v.slice(1).forEach((m,i)=>rhodes(keys,t0+swing(10)+i*.008*SR+hum(80),m,.75,.12+hum(.02),-.2+i*.25))
 if(b>=2){bs(t0,root,1.25,.42);if(full)bs(t0+swing(7),root,.3,.24);bs(t0+swing(10),b%2?root+7:root,.8,.34);if(b%4===3)bs(t0+swing(14),root+(b%8===7?-2:2),.3,.26)}
 if(drums){kick(t0,.85);kick(t0+swing(10),.62);if(b%2)kick(t0+swing(7),.38);snare(t0+swing(4)+.012*SR,.5);snare(t0+swing(12)+.014*SR,.52);if(b%8===7)snare(t0+swing(15),.17)
  for(let s=0;s<16;s++)if(s%2===0||(full&&rnd()<.18))hat(t0+swing(s)+hum(70),(s%4===2?.17:.1)+hum(.03),s===14&&b%4===1)}})
const sing=(at,ph,v,skip=()=>false)=>ph.forEach((n,i)=>{if(!skip(i))rhodes(lead,(at+n[0])*BAR+swing(n[1])+.018*SR+hum(150),n[2],n[3]*60/BPM/4*1.05,v+hum(.02),.12)})
sing(8,M1,.17);sing(16,M2,.17);sing(32,M2,.15,i=>i%5===3);sing(40,M1,.14,i=>i>14||i%4===1)
// vinyl dust
for(let i=0;i<620;i++){const v=.012+.05*rnd()**5,p=hum(.9);put(dust,rnd()*N,40,p,t=>v*Math.exp(-t*2600)*(rnd()*2-1)*2)}
{let l=0,r=0;for(let i=0;i<N;i++){l+=.3*((rnd()*2-1)-l);r+=.3*((rnd()*2-1)-r);dust[0][i]+=l*.0045;dust[1][i]+=r*.0045}}
// sax: a solo where the piano rests, long notes under it later, short answers near the end
// [bar, sixteenth, note, length in sixteenths, scoop up from (semitones), vibrato]
const S1=[[0,4,69,2],[0,6,72,2],[0,8,76,8,1.2,1],[1,2,74,2],[1,4,71,9,1,1],[2,4,67,2],[2,6,71,2],[2,8,74,4,.6],[2,12,76,4],[3,0,72,10,.8,1],
 [4,4,77,4,1],[4,8,76,2],[4,10,74,2],[4,12,72,4],[5,0,71,4],[5,4,69,2],[5,6,71,8,.8,1],[6,4,67,2],[6,6,72,2],[6,8,76,4,1],[6,12,74,4],[7,0,72,4],[7,4,69,10,.6,1]]
const S2=[[0,8,72,8,.8,1],[1,8,67,8,.6,1],[2,8,69,4],[2,12,72,4],[3,8,69,7,.6,1],[4,8,72,8,.8,1],[5,8,67,7,.6,1],[6,8,69,7,.6,1],[7,0,68,12,.8,1]]
const S3=[[3,0,64,2],[3,2,67,2],[3,4,69,4,.8],[7,0,72,2],[7,2,71,2],[7,4,69,9,.8,1]]
let nz=5;const air=()=>{nz=(nz*1664525+1013904223)>>>0;return nz/2147483648-1} // its own noise, so the rest of the tape stays the same
const REED=[1,.8,.62,.4,.27,.17,.1,.06]
const blow=(at,m,dur,vel,scoop=0,vib=0)=>{const f=hz(m),rel=.11;let ph=0,n1=0,n2=0;put(sax,at,(dur+rel)*SR|0,-.18,t=>{
 const sw=vib?Math.min(1,Math.max(0,(t-.35)/.5)):0,wob=Math.sin(TAU*4.8*t),semis=-(scoop+.15)*Math.exp(-((t/.075)**2))+.2*sw*wob
 ph+=TAU*f*2**(semis/12)/SR
 const a=(1-Math.exp(-t/.028))*(.82+.18*Math.exp(-t/.4))*(1+.1*sw*wob)*(t>dur?Math.max(0,1-(t-dur)/rel)**1.5:1),br=.62+.25*Math.exp(-t/.18)+.05*sw*wob
 let v=0;for(let h=0;h<8;h++)v+=REED[h]*br**h*Math.sin((h+1)*ph+h*.6)
 const w=air();n1+=.35*(w-n1);n2+=.12*(n1-n2)
 return vel*a*(.55*v+(.16+.3*Math.exp(-t/.05))*(n1-n2))})}
const horn=(at,ph,v)=>ph.forEach(n=>blow((at+n[0])*BAR+swing(n[1])+.025*SR,n[2],n[3]*60/BPM/4*.98,v,n[4],n[5]))
horn(24,S1,.19);horn(32,S2,.105);horn(40,S3,.15)
// filters and echo run twice round the loop, so the seam is already in its steady state
const lp=(b,fc)=>{const k=1-Math.exp(-TAU*fc/SR);for(const x of b){let a=0,c=0;for(let p=0;p<2;p++)for(let i=0;i<N;i++){a+=k*(x[i]-a);c+=k*(a-c);if(p)x[i]=c}}}
const hp=(b,fc)=>{const k=1-Math.exp(-TAU*fc/SR);for(const x of b){let a=0;for(let p=0;p<2;p++)for(let i=0;i<N;i++){a+=k*(x[i]-a);if(p)x[i]-=a}}}
lp(keys,2300);lp(lead,2900);lp(bass,700);lp(drum,5200);hp(keys,110);lp(sax,2600);hp(sax,140)
const D=Math.round(BEAT*.75),e=[new Float32Array(N),new Float32Array(N)]
for(let p=0;p<2;p++)for(let i=0;i<N;i++){const j=(i-D+N)%N;e[0][i]=.75*(lead[0][j]+.8*sax[0][j])+.38*e[1][j];e[1][i]=.75*(lead[1][j]+.8*sax[1][j])+.38*e[0][j]}
lp(e,1700)
const mix=bus()
for(let i=0;i<N;i++){const bt=i%BAR/BEAT,b=i/BAR|0,d=b>=4&&b<46?1-.2*Math.exp(-(bt%2.5)*2.6):1,tr=.12*Math.sin(TAU*i/N*640);for(const c of [0,1])mix[c][i]=d*(keys[c][i]*(1+(c?-tr:tr))+bass[c][i]*.8)+lead[c][i]*.95+sax[c][i]*.9+e[c][i]*.42+drum[c][i]*.62+dust[c][i]}
// tape wow and flutter: whole numbers of cycles per loop
const out=bus();for(let i=0;i<N;i++){const p=i+SR*(.0011*Math.sin(TAU*i/N*77)+.00012*Math.sin(TAU*i/N*961))+N,j=Math.floor(p),f=p-j;for(const c of [0,1])out[c][i]=mix[c][j%N]*(1-f)+mix[c][(j+1)%N]*f}
hp(out,32)
let pk=0,sq=0;for(const c of [0,1])for(let i=0;i<N;i++){out[c][i]=Math.tanh(out[c][i]*1.25);pk=Math.max(pk,Math.abs(out[c][i]))}
const g=.8/pk,buf=Buffer.alloc(44+N*4);buf.write('RIFF',0);buf.writeUInt32LE(36+N*4,4);buf.write('WAVEfmt ',8);buf.writeUInt32LE(16,16);buf.writeUInt16LE(1,20);buf.writeUInt16LE(2,22);buf.writeUInt32LE(SR,24);buf.writeUInt32LE(SR*4,28);buf.writeUInt16LE(4,32);buf.writeUInt16LE(16,34);buf.write('data',36);buf.writeUInt32LE(N*4,40)
for(let i=0;i<N;i++)for(const c of [0,1]){const v=out[c][i]*g;sq+=v*v;buf.writeInt16LE(Math.round(v*32767+rnd()-.5),44+i*4+c*2)}
fs.writeFileSync(process.argv[2],buf)
const rms=(b,a,z)=>{let s=0;for(let i=a;i<z;i++)s+=b[0][i]**2;return Math.sqrt(s/(z-a))}
console.log('seconds',N/SR,'MB',(buf.length/1e6).toFixed(1),'rms dB',(10*Math.log10(sq/2/N)).toFixed(1),'peak dB',(20*Math.log10(.8)).toFixed(1),'seam step',Math.abs(out[0][0]-out[0][N-1]).toFixed(4))
let ms=0;for(let i=1;i<N;i++)ms=Math.max(ms,Math.abs(out[0][i]-out[0][i-1]));console.log('largest step',ms.toFixed(3),'bus rms',Object.entries({keys,bass,lead,drum,dust}).map(([k,b])=>k+' '+rms(b,16*BAR,24*BAR).toFixed(4)).join(', '))
console.log('level by 4 bars',Array.from({length:12},(_,i)=>(20*Math.log10(rms(out,i*4*BAR,(i+1)*4*BAR)*g)).toFixed(0)).join(' '))
console.log('sax against piano melody: solo',(20*Math.log10(rms(sax,24*BAR,32*BAR)/rms(lead,8*BAR,16*BAR))).toFixed(1),'dB, under',(20*Math.log10(rms(sax,32*BAR,40*BAR)/rms(lead,32*BAR,40*BAR))).toFixed(1),'dB, answers',(20*Math.log10(rms(sax,43*BAR,44*BAR)/rms(lead,40*BAR,48*BAR))).toFixed(1),'dB')
