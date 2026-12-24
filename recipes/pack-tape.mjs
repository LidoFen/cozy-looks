// Shrinks a 16-bit stereo WAV to a quarter (Microsoft ADPCM, which Windows plays by itself): node pack-tape.mjs in.wav out.wav
import fs from 'fs'
const [from,to]=process.argv.slice(2),b=fs.readFileSync(from),SR=b.readUInt32LE(24),N=(b.length-44)/4
// whole blocks only, so that the loop has no silence at its end
const PER=[1024,1000,992,960,1008].find(n=>N%n===0);if(!PER)throw Error('no block size fits '+N)
const SIZE=PER+12,COEF=[[256,0],[512,-256],[0,0],[192,64],[240,0],[460,-208],[392,-232]],ADAPT=[230,230,230,230,307,409,512,614,768,614,512,409,307,230,230,230]
const clamp=v=>v>32767?32767:v<-32768?-32768:v,at=(c,i)=>b.readInt16LE(44+i*4+c*2)
const run=(c,s,p,first)=>{const [k1,k2]=COEF[p];let d=first,o2=at(c,s),o1=at(c,s+1),err=0;const out=new Uint8Array(PER-2);for(let i=2;i<PER;i++){const x=at(c,s+i),g=(o1*k1+o2*k2)>>8;let q=Math.round((x-g)/d);q=q>7?7:q<-8?-8:q;const y=clamp(g+q*d);err+=(x-y)**2;out[i-2]=q&15;d=Math.max(16,(ADAPT[q&15]*d)>>8);o2=o1;o1=y}return {out,err,p,first}}
const best=(c,s)=>{let top;for(let p=0;p<7;p++){let e=0;for(let i=2;i<12;i++)e+=Math.abs(at(c,s+i)-((at(c,s+i-1)*COEF[p][0]+at(c,s+i-2)*COEF[p][1])>>8));for(const k of [.25,.5,1]){const r=run(c,s,p,Math.min(32767,Math.max(16,Math.round(e/10*k))));if(!top||r.err<top.err)top=r}}return top}
const blocks=N/PER,data=Buffer.alloc(blocks*SIZE);let err=0,power=0
for(let n=0;n<blocks;n++){const s=n*PER,L=best(0,s),R=best(1,s);let o=n*SIZE;err+=L.err+R.err;data[o++]=L.p;data[o++]=R.p
 for(const v of [L.first,R.first,at(0,s+1),at(1,s+1),at(0,s),at(1,s)]){data.writeInt16LE(v,o);o+=2}
 for(let i=0;i<PER-2;i++)data[o++]=L.out[i]<<4|R.out[i]}
for(let i=0;i<N;i++)power+=at(0,i)**2+at(1,i)**2
const h=Buffer.alloc(90);h.write('RIFF',0);h.writeUInt32LE(82+data.length,4);h.write('WAVEfmt ',8);h.writeUInt32LE(50,16);h.writeUInt16LE(2,20);h.writeUInt16LE(2,22);h.writeUInt32LE(SR,24);h.writeUInt32LE(Math.floor(SR*SIZE/PER),28);h.writeUInt16LE(SIZE,32);h.writeUInt16LE(4,34);h.writeUInt16LE(32,36);h.writeUInt16LE(PER,38);h.writeUInt16LE(7,40);COEF.forEach(([x,y],i)=>{h.writeInt16LE(x,42+i*4);h.writeInt16LE(y,44+i*4)})
h.write('fact',70);h.writeUInt32LE(4,74);h.writeUInt32LE(N,78);h.write('data',82);h.writeUInt32LE(data.length,86)
fs.writeFileSync(to,Buffer.concat([h,data]))
console.log(to,((90+data.length)/1048576).toFixed(2),'MiB, noise',(10*Math.log10(err/power)).toFixed(1),'dB below the music')
