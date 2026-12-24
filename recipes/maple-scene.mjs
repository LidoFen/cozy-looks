// Draws the Maple look: node maple-scene.mjs ../hooks/maple.ts
import fs from 'fs'
const W=1600,H=900,FPS=60
let seed=23;const rnd=()=>{seed=(seed*1664525+1013904223)>>>0;return seed/4294967296}
const rr=(a,b)=>a+rnd()*(b-a),n1=v=>+v.toFixed(1),R=Math.round
const lg=(id,stops,a='x2="0" y2="1"')=>`<linearGradient id="${id}" ${a}>${stops.map(([o,c,p])=>`<stop offset="${o}" stop-color="${c}"${p!==undefined?` stop-opacity="${p}"`:''}/>`).join('')}</linearGradient>`
const rg=(id,c,a)=>`<radialGradient id="${id}"><stop offset="0" stop-color="${c}" stop-opacity="${a}"/><stop offset=".45" stop-color="${c}" stop-opacity="${n1(a*32)/100}"/><stop offset="1" stop-color="${c}" stop-opacity="0"/></radialGradient>`
const halo=(x,y,r,id,o=1,ry=r)=>`<ellipse cx="${x}" cy="${y}" rx="${r}" ry="${ry}" fill="url(#${id})" opacity="${o}"/>`
const at=(x,y,s,b)=>`<g transform="translate(${x} ${y}) scale(${s})">${b}</g>`
const SUN=[448,372],SHORE=596
// ---- a sheet of cut paper: its edge catches the light, and it darkens what is behind it
const sheet=(d,fill,edge='#ffd9a0',o=.35)=>`<path d="${d}" transform="translate(0 -5)" fill="#2a0f1c" opacity=".13"/><path d="${d}" fill="${fill}" stroke="${edge}" stroke-width="1.6" stroke-opacity="${o}"/>`
// ---- ridges
const ridge=(pts,rough)=>{let d=`M-20 ${H}V${pts[0][1]}`;for(let i=1;i<pts.length;i++){const [x0,y0]=pts[i-1],[x1,y1]=pts[i],k=Math.max(3,R((x1-x0)/34));for(let j=1;j<=k;j++){const t=j/k,e=(1-Math.cos(Math.PI*t))/2;d+=`L${R(x0+(x1-x0)*t)} ${R(y0+(y1-y0)*e+(j<k?rr(-rough,rough):0))}`}}return d+`V${H}Z`}
// ---- strips of cloud, as on an old folding screen
const cloud=(x,y,w,s)=>{const h=13*s;return `M${x} ${y}h${w}a${h} ${h} 0 0 1 0 ${2*h}h${-w*.22|0}a${h*.8|0} ${h*.8|0} 0 0 0 0 ${2*(h*.8|0)}h${w*.12|0}a${h} ${h} 0 0 1 0 ${2*h}h${-(w*.72|0)}a${h} ${h} 0 0 1 0 ${-2*h}h${w*.1|0}a${h*.8|0} ${h*.8|0} 0 0 0 0 ${-2*(h*.8|0)}H${x}a${h} ${h} 0 0 1 0 ${-2*h}Z`}
// ---- round autumn trees
const tuft=(x,y,r)=>{let d='';for(const [a,b,k] of [[0,0,1],[-.75,.32,.72],[.78,.3,.7],[-.35,-.45,.66],[.4,-.42,.62]])d+=`M${R(x+a*r-k*r)} ${R(y+b*r)}a${R(k*r)} ${R(k*r)} 0 1 1 ${R(2*k*r)} 0a${R(k*r)} ${R(k*r)} 0 1 1 ${-R(2*k*r)} 0`;return d}
const wood=(xs,y,r,cols)=>{let o='';for(const x of xs){const q=r*rr(.75,1.25),yy=y(x)-q*.7,c=cols[R(rnd()*(cols.length-1))];o+=`<path d="${tuft(x,yy,q)}" fill="${c}"/><path d="${tuft(x-q*.22,yy-q*.24,q*.5)}" fill="#ffb765" opacity=".2"/>`}return o}
const range=(a,b,s)=>{const o=[];for(let x=a;x<b;x+=rr(s*.7,s*1.3))o.push(R(x));return o}
// ---- pagoda on the far shore
const roof=(y,w,h)=>`M${-w} ${y}q${w*.34|0} -3 ${w*.52|0} ${-h}h${2*(w-(w*.52|0))}q${w*.18|0} ${h-3} ${w*.52|0} ${h}q${-w} -7 ${-2*w} 0Z`
const pagoda=(()=>{let body='',roofs='',lit='',rail='';[[0,46,30],[-50,38,27],[-97,31,25],[-141,25,22]].forEach(([y,w,h],i)=>{body+=`M${-w} ${y}v${-h}h${2*w}v${h}Z`;rail+=`M${-w-5} ${y-1}h${2*w+10}`;roofs+=roof(y-h,w+(i?21:25),20-i);for(let x=-w+7;x<w-9;x+=15)lit+=`M${x} ${y-h+8}h9v${h-13}h-9z`})
 return `<path d="${body}" fill="#4b1c2a"/><path d="${lit}" fill="#ffcf7a"/><path d="${rail}" stroke="#8a3a35" stroke-width="3"/><path d="${roofs}" fill="#2f1424" stroke="#f0a060" stroke-width="1.3" stroke-opacity=".7"/><path d="M0 -181V-222" stroke="#2f1424" stroke-width="4"/><path d="M-7 -192h14M-6 -199h12M-5 -206h10" stroke="#e8a15c" stroke-width="2"/>`})()
const bridge=`<path d="M0 0Q82 -56 164 0V9Q82 -44 0 9Z" fill="#a43a32"/><path d="M0 -15Q82 -72 164 -15" fill="none" stroke="#c9523f" stroke-width="4"/><path d="M4 -16V3M32 -31V-13M60 -40V-23M82 -43V-26M104 -40V-23M132 -31V-13M160 -16V3" stroke="#a43a32" stroke-width="4"/><path d="M44 -14V16M120 -14V16" stroke="#5c2230" stroke-width="6"/>`
// ---- the lake: short strokes of light, denser under the sun
const dashes=(cx,n,spread,y0,y1,seg)=>{let d='';for(let i=0;i<n;i++){const t=rnd()**1.3,y=y0+(y1-y0)*t,w=seg*(.5+1.5*t)*rr(.5,1.2);d+=`M${R(cx+(rnd()+rnd()-1)*spread*(.4+t)-w/2)} ${R(y)}h${R(w)}`}return d}
// ---- maple leaves
const LEAF='M0 11L-.8 4.5L-6 6.5L-5 3.6L-10.5 .8L-7.6 -.8L-9 -5.6L-4.8 -4L-4 -6L-2.6 -5L0 -12L2.6 -5L4 -6L4.8 -4L9 -5.6L7.6 -.8L10.5 .8L5 3.6L6 6.5L.8 4.5Z'
const use=(x,y,s,a,c)=>{const q=a*Math.PI/180,u=n1(s*Math.cos(q)),v=n1(s*Math.sin(q));return `<use href="#l" transform="matrix(${u} ${v} ${-v} ${u} ${R(x)} ${R(y)})" class="${c}"/>`.replace(/([ (]-?)0\./g,'$1.')}
// neighbours of one colour share a group
const pack=t=>t.replace(/(?:<use [^>]*class="(\w+)"\/>)(?:<use [^>]*class="\1"\/>)+/g,(m,c)=>`<g class="${c}">${m.replaceAll(` class="${c}"`,'')}</g>`)
// canopy: big soft shapes with leaves along their edges
const clumps=[[1590,40,150],[1470,18,130],[1350,4,104],[1240,-14,84],[1560,190,112],[1450,120,92],[1330,84,68],[1615,310,92],[1225,58,44],[1140,2,52]]
const canopy=(()=>{let far='',near='',leaves='';clumps.forEach(([x,y,r],i)=>{far+=tuft(x+14,y+20,r);near+=tuft(x,y,r*.9);for(let k=0;k<R(r*.34);k++){const a=k%3?rr(.1,3.3):rr(0,6.28),q=r*(k%3?rr(.62,1.2):rr(.1,.75));leaves+=use(x+Math.cos(a)*q*1.15,y+Math.sin(a)*q*.95,rr(.9,1.75),rr(0,360),['ma','mb','mc','ma','md'][R(rnd()*4)])}})
 return `<path d="${far}" fill="#591b26"/><path d="${near}" fill="#8f2c2b"/>${leaves}`})()
const trunk=`<path d="M1640 930C1560 860 1556 720 1566 600C1570 545 1560 500 1520 470L1530 440C1572 452 1590 430 1580 340L1560 180L1620 160L1660 420V930Z" fill="#35151f"/><path d="M1564 640C1572 545 1562 500 1522 470" fill="none" stroke="#f0a060" stroke-width="2.4" opacity=".55"/><path d="M1590 760q-14 -60 -6 -120M1604 600q-10 -50 0 -100M1618 820q-14 -60 -8 -140" fill="none" stroke="#5a2a30" stroke-width="4" stroke-linecap="round"/>`
const branch=`<path d="M1600 452C1520 470 1420 494 1330 490C1270 487 1215 470 1160 478C1215 484 1262 506 1330 514C1430 522 1530 520 1610 520Z" fill="#35151f"/><path d="M1528 468C1490 477 1410 495 1330 491C1270 488 1215 471 1160 478" fill="none" stroke="#f0a060" stroke-width="2.2" opacity=".55"/><path d="M1262 487C1240 462 1220 452 1192 446C1222 446 1252 456 1280 486Z" fill="#35151f"/>`
let twigs='';for(const [x,y,s] of [[1160,474,1.5],[1176,488,1.2],[1190,444,1.5],[1206,456,1.1],[1232,446,1.3],[1148,488,1.1],[1215,500,1.25],[1250,508,1]])twigs+=use(x,y,s,rr(0,360),['ma','mb','mc'][R(rnd()*2)])
// ---- paper lanterns on the branch
const lantern=(x,y,l,s,c)=>`<path d="M${x} ${y}v${l}" stroke="#35151f" stroke-width="2.4"/>`+at(x,y+l,s,`<path d="M-13 0h26v7h-26zM-12 66h24v7h-24z" fill="#35151f"/><path d="M-12 7Q-35 18 -35 37T-12 66H12Q35 56 35 37T12 7Z" fill="${c}"/><path d="M-8 7Q-20 18 -20 37T-8 66H8Q20 56 20 37T8 7Z" fill="#ffe3a0" opacity=".6"/><path d="M-26 17Q0 23 26 17M-34 30Q0 38 34 30M-34 44Q0 52 34 44M-26 56Q0 62 26 56" fill="none" stroke="#a5402c" stroke-width="1.6" opacity=".6"/><path d="M0 73v18M-3 91h6l2 16h-10z" stroke="#c9523f" stroke-width="2" fill="#c9523f"/>`)
const lanterns=lantern(1186,482,40,1.06,'#ffae5a')+lantern(1282,504,84,.9,'#ff9a55')+lantern(1392,512,58,1.12,'#ffb765')
// ---- the bank, its grasses and a stone lantern
let grass='',plume='';for(let i=0;i<26;i++){const x=rr(168,262),b=rr(-34,58),h=rr(110,245),y=850-rr(0,20);grass+=`M${R(x)} ${R(y)}q${R(b*.2)} ${R(-h*.6)} ${R(b)} ${R(-h)}`;if(i%2===0){const px=R(x+b),py=R(y-h);for(let q=0;q<7;q++){const t=q/6;plume+=`M${R(px-b*.05*q)} ${R(py+q*7)}q${R(5+t*5)} ${R(-20+t*4)} ${R(17+t*6+b*.12)} ${R(-22+t*16)}`}}}
let blades='';for(let i=0;i<60;i++){const x=rr(120,640),k=x>420?.45:1,h=rr(24,66)*k;blades+=`M${R(x-3)} 905L${R(x+rr(-16,16))} ${R(858+(x-150)*.06-h)}L${R(x+4)} 905Z`}
const bank='M-20 910V832C80 806 190 818 280 838C390 862 540 868 790 912Z'
const stone=`<path d="M-26 0h52l-7 -13h-38zM-9 -13h18v-44h-18zM-24 -57h48l-6 -10h-36z" fill="#5d4552"/><path d="M-19 -67h38v-29h-38z" fill="#47333f"/><path d="M-12 -71h24v-21h-24z" fill="#ffd486"/><path d="M0 -92v21" stroke="#47333f" stroke-width="3"/><path d="M-36 -94q16 -5 25 -21h22q9 16 25 21q-36 -8 -72 0zM-5 -115h10l-5 -13z" fill="#6f5562" stroke="#f0b070" stroke-width="1.3" stroke-opacity=".6"/>`
// ---- koi, circling one another
const koi=(c,p)=>`<g><path d="M-30 0Q-48 -15 -58 -13Q-50 0 -58 13Q-48 15 -30 0Z" fill="${c}" opacity=".7"/><path d="M8 -9q-6 -17 -17 -18q0 12 5 19zM8 9q-6 17 -17 18q0 -12 5 -19z" fill="${c}" opacity=".75"/><path d="M38 0Q26 -14 4 -13Q-20 -11 -36 0Q-20 11 4 13Q26 14 38 0Z" fill="${c}"/><path d="M26 -9Q12 -14 6 -12Q4 0 16 4Q28 2 26 -9ZM-6 -11Q-18 -9 -22 -5Q-14 5 -4 2Z" fill="${p}"/></g>`
const pond=`<g transform="translate(500 748) scale(1 .46)"><g class="swim"><g transform="translate(0 -92)">${koi('#fff0dc','#e4552f')}</g><g transform="translate(0 92) rotate(180)">${koi('#ef7a35','#fff0dc')}</g></g></g>`
const leap=`<g transform="translate(575 690)"><g transform="translate(58 3)"><g class="lake-ring"><ellipse rx="60" ry="15" fill="none" stroke="#ffe0ae" stroke-width="2.4"/><ellipse rx="36" ry="9" fill="none" stroke="#ffe0ae" stroke-width="1.8"/></g></g><g clip-path="url(#water)"><g class="lake-koi">${koi('#ef7a35','#fff0dc')}</g></g></g>`
const boat=`<g transform="translate(0 664)"><g class="lake-boat">${halo(0,-14,64,'glow',.8)}<path d="M-19 0h38l-6 9h-26z" fill="#4b1c2a"/><path d="M-13 0v-25h26v25z" fill="#ffc66e"/><path d="M-13 -25h26M0 -25v25M-13 0h26" stroke="#a5402c" stroke-width="2" fill="none"/><path d="M-24 17h48M-14 25h28" stroke="#ffce80" stroke-width="2.4" opacity=".55"/></g></g>`
const geese=(()=>{let d='';for(const [x,y] of [[0,0],[-26,-13],[-28,14],[-53,-25],[-57,28],[-82,-38],[-86,41]])d+=`M${x-11} ${y-6}q7 -2 11 6q5 -8 12 -7q-7 2 -11 11q-4 -8 -12 -10Z`;return `<g class="lake-geese"><path d="${d}" fill="#3a1626"/></g>`})()
// ---- the red panda
const F='#c0562c',F2='#8f3a24',DK='#351620',CR='#ffe9cf'
const rim=(d,o=.7)=>`<path d="${d}" fill="none" stroke="#ffbe78" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" opacity="${o}"/>`
const TAIL='M0 0C20 10 30 36 26 72C22 108 8 128 14 156'
const tail=`<g class="panda-tail"><path d="${TAIL}" fill="none" stroke="${F}" stroke-width="31" stroke-linecap="round"/><path d="${TAIL}" fill="none" stroke="#efa066" stroke-width="31" stroke-dasharray="13 21" stroke-dashoffset="-20"/><path d="M14 146L14 157" stroke="${DK}" stroke-width="31" stroke-linecap="round"/>${rim('M-13 8C4 22 14 42 11 72C8 100 -4 120 -2 146',.5)}</g>`
const body=`<path d="M-74 30C-84 -8 -46 -42 6 -44C66 -46 112 -20 114 14Q114 34 96 34H-60Z" fill="${F}"/><path d="M-64 34C-60 14 -30 8 -8 20Q6 28 2 34ZM52 34C50 10 84 0 104 14Q116 26 98 34Z" fill="${DK}"/><path d="M40 -22Q74 -14 84 6" fill="none" stroke="${F2}" stroke-width="4" stroke-linecap="round" opacity=".6"/>${rim('M-56 -14C-38 -34 -16 -43 6 -44C40 -45 70 -37 90 -22')}`
const ear=(x,y,c,m)=>`<g class="${c}"><path d="M${x-17*m} ${y+16}Q${x-19*m} ${y-20} ${x-3*m} ${y-22}Q${x+15*m} ${y-16} ${x+18*m} ${y+4}Z" fill="${CR}"/><path d="M${x-9*m} ${y+10}Q${x-10*m} ${y-12} ${x-2*m} ${y-13}Q${x+8*m} ${y-8} ${x+9*m} ${y+2}Z" fill="${DK}"/></g>`
const face=`<path d="M-52 6C-56 -26 -30 -42 0 -42S56 -26 52 6C50 30 26 40 0 40S-50 30 -52 6Z" fill="${F}"/><path d="M-50 8C-48 30 -24 40 0 40S48 30 50 8C40 0 30 2 22 12Q12 2 0 2T-22 12C-30 2 -40 0 -50 8Z" fill="${CR}"/><path d="M-32 -20Q-24 -28 -13 -21Q-20 -12 -30 -13ZM32 -20Q24 -28 13 -21Q20 -12 30 -13Z" fill="${CR}"/><path d="M-30 6Q-22 -2 -15 7Q-18 24 -30 33Q-36 18 -30 6ZM30 6Q22 -2 15 7Q18 24 30 33Q36 18 30 6Z" fill="${F2}"/><path d="M-8 13Q0 9 8 13Q6 21 0 22Q-6 21 -8 13Z" fill="${DK}"/><path d="M0 22v4M-7 28q4 3 7 -1q3 4 7 1" fill="none" stroke="${DK}" stroke-width="2" stroke-linecap="round"/>${rim('M-52 0C-52 -26 -28 -42 0 -42Q12 -42 22 -39')}`
const eyes=[-22,22].map(x=>`<ellipse cx="${x}" cy="2" rx="7.6" ry="7.4" fill="#200c14"/>`).join('')
const glint=[-22,22].map(x=>`<circle cx="${x-2}" cy="-1" r="2.4" fill="#fff4dc"/><circle cx="${x+2.6}" cy="4.4" r="1.2" fill="#ffbe78"/>`).join('')
const head=`<g class="panda-head">${ear(-40,-28,'panda-earL',1)}${ear(40,-28,'panda-earR',-1)}${face}<path class="panda-shut" d="M-30 1Q-22 8 -14 1M30 1Q22 8 14 1" fill="none" stroke="#200c14" stroke-width="3" stroke-linecap="round"/><g class="panda-eyes">${eyes}<g class="panda-look">${glint}</g></g><g class="panda-yawn"><path d="M-12 23Q0 18 12 23Q14 42 0 44Q-14 42 -12 23Z" fill="#4a1626"/><path d="M-7 36Q0 29 7 36Q5 42 0 42T-7 36Z" fill="#e8848c"/></g></g>`
const panda=`<g transform="translate(1398 462)"><g transform="translate(98 20)">${tail}</g>${body}<g transform="translate(-62 0)">${head}</g></g>`
// ---- falling leaves: four ways of tumbling, sixteen leaves
const WAYS=[[0,40,-30,26,-52],[0,-46,14,-60,-18],[0,30,60,8,-34],[0,-24,-70,-36,-96]]
const tumble=WAYS.map((w,i)=>`@keyframes tumble${i}{`+w.map((x,k)=>`${k*25}%{transform:translate(${x-k*36}px,${R(-40+k*245)}px) rotate(${[0,95,40,170,250][k]*(i%2?-1:1)}deg)}`).join('')+'}').join('')
const T=[15,19,23,17],SC=[1.15,1.5,.95,1.9]
let falling='';for(let i=0;i<16;i++){const w=i%4,x=[1500,260,1340,560,1180,430,1580,330,1440,640,1240,520,1390,220,1130,900][i]+80,s=SC[(i>>2)%4]*rr(.85,1.15)
 falling+=`<g transform="translate(${x} 0)"><g class="tum t${w}" style="animation-delay:-${n1(T[w]*((i*.618)%1))}s"><path d="${LEAF}" transform="scale(${s.toFixed(2)} ${(s*rr(.6,1)).toFixed(2)})" class="${['ma','mc','mb','md'][(i*3+(i>>2))%4]}"/></g></g>`}
const ease=t=>(1-Math.cos(Math.PI*t))/2,seg=(name,n,f)=>`@keyframes ${name}{`+Array.from({length:n+1},(_,i)=>`${100*i/n}%{${f(i/n)}}`).join('')+'}'
const h1=[[-20,430],[120,330],[260,420],[420,360],[560,300],[700,400],[860,330],[1010,410],[1180,300],[1360,400],[1500,340],[1620,400]]
const h2=[[-20,470],[90,430],[230,500],[380,520],[560,462],[760,520],[960,450],[1150,500],[1330,430],[1500,500],[1620,460]]
const h3=[[-20,540],[180,528],[340,566],[560,572],[800,545],[1000,566],[1200,530],[1420,560],[1620,520]]
const shore=x=>588+5*Math.sin(x*.02)
const stars=(()=>{let d='';for(let i=0;i<46;i++)d+=`M${R(rr(0,W))} ${R(rr(20,190))}h.1`;return d})()
const svg=`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${W} ${H}" preserveAspectRatio="xMidYMax slice"><style>
.ma{fill:#d9482b}.mb{fill:#f08a3a}.mc{fill:#b5302e}.md{fill:#ffb84f}
.glim{stroke:#ffe2a6;stroke-linecap:round;fill:none;will-change:opacity}.g1{animation:shimmer 3s steps(6) infinite alternate}.g2{animation:shimmer 3s steps(6) -3s infinite alternate}
.breath{animation:breath 5s steps(8) infinite alternate;will-change:opacity}
.swim{animation:swim 46s steps(${46*30}) infinite;will-change:transform}@keyframes swim{to{transform:rotate(360deg)}}
.tum{will-change:transform}${T.map((t,i)=>`.t${i}{animation:tumble${i} ${t}s steps(${R(t*FPS/4)}) infinite}`).join('')}
${tumble}${seg('shimmer',4,t=>`opacity:${(1-.7*ease(t)).toFixed(3)}`)}${seg('breath',4,t=>`opacity:${(1-.3*ease(t)).toFixed(3)}`)}
.panda-tail{transform-origin:0px 0px}.panda-head{transform-origin:20px 30px}.panda-earL{transform-origin:-34px -18px}.panda-earR{transform-origin:34px -18px}.panda-yawn{opacity:0;transform-origin:0px 22px}.panda-eyes{opacity:0;transform-origin:0px 2px}.lake-ring,.lake-koi,.lake-boat,.lake-geese{opacity:0}/*maple*/
</style><defs><path id="l" d="${LEAF}"/><clipPath id="water"><path d="M-200 -260h400V6h-400z"/></clipPath>${lg('sky',[[0,'#2b1636'],[.2,'#54234a'],[.4,'#a2424f'],[.56,'#e07f4c'],[.66,'#f7bd6c']])}${lg('m1',[[0,'#a84a52'],[1,'#e58a58']])}${lg('m2',[[0,'#7b3048'],[1,'#c4604e']])}${lg('m3',[[0,'#57203a'],[1,'#8f3b42']])}${lg('lake',[[0,'#eda05c'],[.14,'#c0634f'],[.42,'#6f2e4a'],[1,'#29132c']])}${lg('mist',[[0,'#ffcf8a',0],[1,'#ffcf8a',.55]])}${lg('bankg',[[0,'#4a2030'],[1,'#1f0d1a']])}${rg('sun','#ffe2a0',.85)}${rg('glow','#ffb45e',.7)}</defs>
<rect width="${W}" height="${H}" fill="url(#sky)"/><path d="${stars}" stroke="#ffe9cf" stroke-width="2.2" stroke-linecap="round" opacity=".5"/>
${halo(...SUN,330,'sun',.8)}<circle cx="${SUN[0]}" cy="${SUN[1]}" r="66" fill="#fff0c4"/><circle cx="${SUN[0]}" cy="${SUN[1]}" r="82" fill="none" stroke="#ffe6ae" stroke-width="2" opacity=".5"/>
<path d="${cloud(250,196,250,1)}${cloud(1010,150,210,.9)}" fill="#c25a56" opacity=".55"/><path d="${cloud(520,330,190,.72)}${cloud(196,318,150,.7)}${cloud(1130,300,190,.8)}" fill="#f3a867" opacity=".62"/>
${geese}${sheet(ridge(h1,7),'url(#m1)')}<rect y="360" width="${W}" height="200" fill="url(#mist)" opacity=".7"/>
${sheet(ridge(h2,7),'url(#m2)')}<rect y="430" width="${W}" height="150" fill="url(#mist)" opacity=".6"/>
${sheet(ridge(h3,4),'url(#m3)')}${wood(range(-10,1620,58),x=>572+6*Math.sin(x*.013),30,['#7e2c3a','#93383a','#a8483a','#6d2638'])}
<rect y="500" width="${W}" height="96" fill="url(#mist)" opacity=".4"/>
${wood([188,214,412,438,640,680,730,790,850,910,960,1030,1090,1150,1210],shore,36,['#b8422f','#d0602f','#9c3130','#de7d36'])}${halo(300,540,150,'glow',.55)}${at(304,592,1.02,pagoda)}${wood([236,262,350,372,566,596],x=>shore(x)+4,22,['#d0602f','#b8422f','#e08c3c'])}
<rect y="${SHORE}" width="${W}" height="${H-SHORE}" fill="url(#lake)"/>
<g transform="translate(304 600) scale(1.02 -.62)" opacity=".26">${pagoda}</g><path d="M-10 ${SHORE}H1610V${SHORE+7}Q800 ${SHORE+13} -10 ${SHORE+6}Z" fill="#3a1626" opacity=".7"/>${at(398,598,1,bridge)}
<path d="${dashes(SUN[0]+14,70,100,612,850,42)}" class="glim" stroke-width="3" opacity=".55" style="stroke:#ffd08a"/><path d="${dashes(860,70,900,640,880,60)}" stroke="#ffb27a" stroke-width="2" stroke-linecap="round" opacity=".16"/><path d="${dashes(1290,26,90,700,880,40)}" stroke="#ffc070" stroke-width="3" stroke-linecap="round" opacity=".3"/>
${canopy}${halo(1186,560,170,'glow',.55)}${halo(1282,622,150,'glow',.5)}${halo(1392,614,180,'glow',.55)}${lanterns}${trunk}${branch}${twigs}
<path d="${bank}" fill="url(#bankg)" stroke="#f0a060" stroke-width="2" stroke-opacity=".5"/>
<path d="${grass}" fill="none" stroke="#7c3f38" stroke-width="2.6" stroke-linecap="round"/><path d="${plume}" fill="none" stroke="#f3c893" stroke-width="3.4" stroke-linecap="round" opacity=".8"/><path d="${blades}" fill="#2a111f"/>${halo(318,778,150,'glow',.5)}${at(318,866,1.16,stone)}
<path d="M1100 910Q1300 846 1610 838V910Z" fill="url(#bankg)" stroke="#f0a060" stroke-width="2" stroke-opacity=".4"/>${Array.from({length:44},()=>{const x=rr(1190,1600);return use(x,900-(x-1100)*.1+rr(0,34)-12,rr(.8,1.4),rr(0,360),['ma','mb','mc','md'][R(rnd()*3)])}).join('')}
<path d="${dashes(SUN[0]+22,26,84,620,830,38)}" class="glim g1" stroke-width="3"/><path d="${dashes(SUN[0]+22,26,84,620,830,38)}" class="glim g2" stroke-width="3"/>
${pond}${boat}${leap}<g class="breath">${halo(1186,560,96,'glow',.5)}${halo(1282,622,84,'glow',.5)}${halo(1392,614,100,'glow',.5)}</g>${panda}${falling}
</svg>`.replace(/\n/g,'')
const done=pack(svg)
fs.writeFileSync(process.argv[2],'// Generated once and kept as a constant: a paper-cut lake in autumn, at dusk.\nexport const MAPLE = '+JSON.stringify(done)+'\n')
console.log(done.length)
