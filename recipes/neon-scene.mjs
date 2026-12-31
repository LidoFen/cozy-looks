import fs from 'fs'
const W=1600,H=900
let seed=11;const rnd=()=>{seed=(seed*1664525+1013904223)>>>0;return seed/4294967296}
const ri=(a,b)=>a+Math.floor(rnd()*(b-a+1)),pick=a=>a[Math.floor(rnd()*a.length)]
// ---- city: three depths, each with its own haze
const city=(n,top,spread,wmin,wmax,fill,lit,step)=>{let d='',win={a:'',c:'',p:''},x=-20
 while(x<W+20){const w=ri(wmin,wmax),edge=Math.abs(x+w/2-800)/800,y=Math.round(top-edge*spread+ri(-45,45))
  d+=`M${x} 900V${y}`;const t=ri(0,3)
  if(t===1)d+=`h${w*.3|0}v-18h${w*.4|0}v18H${x+w}V900Z`;else if(t===2)d+=`H${x+w*.48|0}v-46h4v46H${x+w}V900Z`;else if(t===3)d+=`L${x+w} ${y-16}V900Z`;else d+=`H${x+w}V900Z`
  for(let wy=y+16;wy<790;wy+=step)for(let wx=x+8;wx<x+w-10;wx+=step*.8|0)if(rnd()<lit)win[pick(['a','a','a','c','p'])]+=`M${wx} ${wy}h${step*.36|0}v${step*.42|0}h-${step*.36|0}z`
  x+=w+(n?ri(0,14):0)}
 return `<path fill="${fill}" d="${d}"/>`+Object.entries(win).map(([k,v])=>`<path class="w${k}${n}" d="${v}"/>`).join('')}
// ---- neon tubes: wide faint strokes under a bright core, no filters
const neon=(d,c,w=3)=>`<path d="${d}" fill="none" stroke="${c}" stroke-linecap="round" stroke-linejoin="round" stroke-width="${w*7}" opacity=".07"/><path d="${d}" fill="none" stroke="${c}" stroke-linecap="round" stroke-linejoin="round" stroke-width="${w*3.4}" opacity=".17"/><path d="${d}" fill="none" stroke="${c}" stroke-linecap="round" stroke-linejoin="round" stroke-width="${w}"/><path d="${d}" fill="none" stroke="#fff" stroke-linecap="round" stroke-linejoin="round" stroke-width="${w*.35}" opacity=".7"/>`
const halo=(x,y,r,id,o=1)=>`<circle cx="${x}" cy="${y}" r="${r}" fill="url(#${id})" opacity="${o}"/>`
const at=(x,y,s,b)=>`<g transform="translate(${x} ${y}) scale(${s})">${b}</g>`
const bowl=neon('M-46 0H46Q42 40 14 46H-14Q-42 40 -46 0Z','#ff6fb5')+neon('M-16 -14q-8 -10 0 -20t0 -20M4 -14q-8 -10 0 -20t0 -20M24 -14q-8 -10 0 -20t0 -20','#ffc27a',2.4)+neon('M30 -4L62 -44M40 -2L72 -38','#58dfe6',2.2)
const tape=neon('M-56 -34H56Q62 -34 62 -28V28Q62 34 56 34H-56Q-62 34 -62 28V-28Q-62 -34 -56 -34ZM-34 34L-26 16H26L34 34','#58dfe6')+neon('M-14 -8a13 13 0 1 1 -26 0a13 13 0 1 1 26 0M40 -8a13 13 0 1 1 -26 0a13 13 0 1 1 26 0','#ff6fb5',2.6)
const sign=(()=>{let d='';for(const [y,g] of [[0,'M-13 0H13M0 -12V14M-11 14H11'],[46,'M-13 34H13M-9 34V60M9 34V60M-9 47H9'],[92,'M0 80V108M-14 90H14M-12 108L0 98L12 108']])d+=g;return d})()
// ---- rain: slanted, repeated along its own direction so the loop has no seam
const rain=(n,P,dx,len,wd)=>{let d='';for(let i=0;i<n;i++){const x=ri(-10,W+dx),y=ri(0,P);for(let k=-1;k*P<H;k++)d+=`M${x-k*dx} ${y+k*P}l-${(len*dx/P).toFixed(1)} ${len}`}return `<path d="${d}" stroke-width="${wd}"/>`}
const FPS=60,R=[{n:70,P:450,dx:54,len:26,w:1.1,t:1.5},{n:34,P:450,dx:62,len:44,w:1.7,t:1}]
const drops=(()=>{let a='',b='';for(let i=0;i<150;i++){const x=ri(20,1580),y=ri(20,740),r=(1+rnd()*2.6);a+=`M${x} ${y}m-${r.toFixed(1)} 0a${r.toFixed(1)} ${(r*1.25).toFixed(1)} 0 1 0 ${(2*r).toFixed(1)} 0a${r.toFixed(1)} ${(r*1.25).toFixed(1)} 0 1 0 -${(2*r).toFixed(1)} 0`;if(i%5===0)b+=`M${x} ${y-4}V${y-ri(20,70)}`}return `<path d="${a}" fill="#cfe3ff" opacity=".2"/><path d="${b}" stroke="#cfe3ff" stroke-width="1.6" opacity=".09"/>`})()
// ---- room
const leaf=(x,y,a,l,w)=>{const c=Math.cos(a),s=Math.sin(a),p=(u,v)=>`${(x+u*c-v*s).toFixed(1)} ${(y+u*s+v*c).toFixed(1)}`;return `M${p(0,0)}Q${p(l*.45,-w)} ${p(l,0)}Q${p(l*.45,w)} ${p(0,0)}Z`}
let plant='',plantL='';for(const [a,l,w] of [[-2.7,86,15],[-2.35,112,17],[-2,128,18],[-1.65,140,18],[-1.3,126,18],[-.95,108,17],[-.55,84,15]]){plant+=leaf(0,0,a,l,w);plantL+=leaf(0,0,a,l,w*.35)}
let vine='',vl='';for(const [x,len,ph] of [[0,250,0],[34,170,1.5],[-30,130,3]]){let px=x,py=0;vine+=`M${x} 0`;for(let y=20;y<=len;y+=20){const nx=x+Math.sin(y/34+ph)*9;vine+=`L${nx.toFixed(1)} ${y}`;const s=(y/20)%2?1:-1;vl+=leaf(nx,y,s>0?.5:2.64,21,8);}}
// ---- a fright: fur on end along the back, a bottle-brush tail, and four stiff legs
const curve=(p,t)=>{const u=1-t,f=k=>u*u*u*p[0][k]+3*u*u*t*p[1][k]+3*u*t*t*p[2][k]+t*t*t*p[3][k];return [f(0),f(1)]}
const teeth=(p,n,near,far,side)=>Array.from({length:n+1},(_,i)=>{const t=i/n,[x,y]=curve(p,t),[a,b]=curve(p,Math.max(0,t-.01)),[c,d]=curve(p,Math.min(1,t+.01)),l=Math.hypot(c-a,d-b),r=(i%2?far:near)*side*(p.length>4?p[4](t):1);return [+(x+(d-b)/l*r).toFixed(1),+(y-(c-a)/l*r).toFixed(1)]})
const line=a=>a.map(q=>q.join(' ')).join('L')
const spine=teeth([[-16,-28],[46,-28],[98,2],[104,40]],22,-1,10,1),brush=[[92,46],[142,30],[118,-20],[138,-74],t=>.55+Math.sin(Math.PI*Math.min(1,t*1.08))*.6]
const fur=[...teeth(brush,16,13,21,-1),...teeth(brush,16,13,21,1).reverse()]
const fright=`<g class="cat-puff"><path fill="#2c2140" d="M${line(fur)}Z"/><path fill="none" stroke="#ffb36b" stroke-width="1.6" stroke-linejoin="round" opacity=".45" d="M${line(fur.slice(0,17))}"/><path fill="#1c1526" stroke="#ffb36b" stroke-width="1.4" stroke-linejoin="round" stroke-opacity=".55" d="M${line(spine)}"/></g>`
const catLegs=`<g class="cat-legs"><path fill="none" stroke="#150f1e" stroke-width="15" stroke-linecap="round" d="M-62 52L-58 79M72 52L68 79"/><path fill="none" stroke="#231a30" stroke-width="15" stroke-linecap="round" d="M-88 52L-94 79M92 50L97 79"/></g>`
const catShade=`<ellipse cx="4" cy="62" rx="122" ry="9" fill="#07050d" opacity=".55"/>`
// ---- the rat: feet at 0, nose to the left
const ratLeg=(x,c)=>`<g transform="translate(${x} -6)"><path class="${c}" d="M0 0L-1 6h-3" fill="none" stroke="#6b5566" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"/></g>`
const rat=`<g class="cat-rat"><ellipse cx="0" cy="1" rx="38" ry="3.500" fill="#07050d" opacity=".5"/>${ratLeg(-10,'cat-stepB')}${ratLeg(19,'cat-stepA')}<g class="cat-sniff"><path d="M25 -9Q42 -1 56 -8T86 -10" fill="none" stroke="#b7727f" stroke-width="2.600" stroke-linecap="round"/><path fill="#55455a" d="M-40 -8Q-31 -18 -19 -18Q-7 -28 9 -26Q30 -23 29 -9Q28 -3 20 -3H-27Q-36 -3 -40 -8Z"/><path fill="none" stroke="#ffb36b" stroke-width="1.600" stroke-linecap="round" opacity=".75" d="M-37 -11Q-30 -18 -19 -18M-8 -24Q0 -27 9 -26Q22 -24 27 -16"/><circle cx="-15" cy="-20" r="6" fill="#55455a"/><circle cx="-15" cy="-20" r="3.600" fill="#c98a94"/><circle cx="-28" cy="-12" r="1.900" fill="#120c18"/><circle cx="-28.500" cy="-12.600" r=".7" fill="#fff1e0"/><circle cx="-40" cy="-8" r="2" fill="#e08a96"/><path d="M-36 -7l-9 4M-36 -8l-11 0" stroke="#e9c3a0" stroke-width=".7" opacity=".6"/></g>${ratLeg(-19,'cat-stepA')}${ratLeg(11,'cat-stepB')}</g>`
const catBack=`<g class="cat-hop">${catLegs}<g class="cat-body">${fright}<path fill="#1c1526" d="M-104 60C-122 18 -76 -28 -16 -28C46 -28 98 2 104 40Q106 60 88 60Z"/><path fill="#1c1526" d="M-110 60C-117 48 -112 36 -98 32H-50V60Z"/><path fill="none" stroke="#ffb36b" stroke-width="2.4" stroke-linecap="round" opacity=".6" d="M-42 -24C-34 -27 -26 -28 -16 -28C14 -28 40 -20 60 -10"/></g></g>`
const rim=d=>`<path fill="none" stroke="#ffb36b" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" opacity=".75" d="${d}"/>`
const eye=x=>`<ellipse cx="${x}" cy="28" rx="7" ry="5.6" fill="#ffc76e"/>`,pupil=x=>`<ellipse cx="${x}" cy="28" rx="1.9" ry="4.6" fill="#1a1020"/>`
const catFront=`<g class="cat-hop"><g class="cat-tail"><path fill="none" stroke="#2c2140" stroke-width="15" stroke-linecap="round" d="M88 50C104 60 60 62 16 54"/><path fill="none" stroke="#ffb36b" stroke-width="1.6" stroke-linecap="round" opacity=".35" d="M14 47C36 51 56 53 74 52"/></g><g class="cat-head"><g class="cat-earL"><path fill="#231a30" d="M-112 10L-110 -22L-86 -4Z"/>${rim('M-111 5L-110 -22L-89 -6')}</g><g class="cat-earR"><path fill="#231a30" d="M-70 -5L-48 -20L-45 9Z"/>${rim('M-67 -7L-48 -20')}</g><path fill="#231a30" d="M-112 60C-126 40 -122 14 -108 4Q-94 -7 -78 -8Q-60 -7 -47 6C-34 20 -36 48 -52 60Z"/>${rim('M-119 40C-120 22 -116 10 -108 4')}${rim('M-89 -6Q-78 -9 -67 -7')}<path fill="none" stroke="#e9c3a0" stroke-width="2" stroke-linecap="round" opacity=".75" d="M-84 38l3 3l3 -3"/><g class="cat-yawn"><path fill="#4a1626" d="M-91 42Q-81 38 -71 42Q-69 58 -81 59Q-93 58 -91 42Z"/><path fill="#e07a8c" d="M-87 54Q-81 47 -75 54Q-77 58 -81 58Q-85 58 -87 54Z"/><path fill="#fff1e0" d="M-89 41.500l1.800 5l1.800 -5.600zM-76.600 40.900l1.800 5.600l1.800 -5z"/></g><path class="cat-shut" fill="none" stroke="#e9c3a0" stroke-width="2" stroke-linecap="round" opacity=".75" d="M-103 28q6 6 12 0M-72 28q6 6 12 0"/><g class="cat-eyes">${eye(-97)}${eye(-66)}<g class="cat-look">${pupil(-97)}${pupil(-66)}</g></g></g></g>`
const mug=`<path fill="none" stroke="#7b4a5c" stroke-width="8" d="M27 16q24 0 20 20t-24 16"/><path fill="#8d5468" d="M-30 4H30L25 62Q24 68 17 68H-17Q-24 68 -25 62Z"/><path fill="#ffb978" opacity=".3" d="M-30 4H-16L-13 68H-17Q-24 68 -25 62Z"/><ellipse cy="4" rx="30" ry="6" fill="#3a1f2a"/>`
const lamp=`<path fill="none" stroke="#2c2233" stroke-width="9" stroke-linecap="round" stroke-linejoin="round" d="M0 0V-10L-52 -128L22 -214"/><path fill="none" stroke="#ffb870" stroke-width="1.6" opacity=".45" d="M-47 -126L25 -210"/><ellipse cy="2" rx="50" ry="10" fill="#2c2233"/><g transform="translate(26 -216) rotate(28)"><path fill="#b4553f" d="M-16 -18H16L52 40H-52Z"/><path fill="#ffcf96" opacity=".35" d="M6 -18H16L52 40H30Z"/><ellipse cy="40" rx="52" ry="9" fill="#ffe3b0"/></g>`
const books=`<path fill="#5b2f4d" d="M0 0h150v24H0z"/><path fill="#285062" d="M10 -22h130v22H10z"/><path fill="#8a5236" d="M4 -42h120v20H4z"/><path fill="#ffd9a6" opacity=".35" d="M14 0h5v24h-5zM130 0h5v24h-5zM24 -22h4v22h-4zM18 -42h5v20h-5zM104 -42h5v20h-5z"/>`
const steam=[0,1,2].map(i=>`<path class="st s${i}" d="M${-10+i*10} -6q-9 -14 0 -28t0 -28" fill="none" stroke="#f4dccb" stroke-width="5" stroke-linecap="round"/>`).join('')
const car=(c,y,cols)=>`<g class="car ${c}"><path d="M0 ${y}h-70" stroke="${cols}" stroke-width="2" opacity=".25"/><path d="M0 ${y}h-22" stroke="${cols}" stroke-width="2.4" opacity=".5"/><circle cy="${y}" r="2.8" fill="#fff"/><circle cy="${y}" r="8" fill="${cols}" opacity=".3"/></g>`
const seg=(name,n,f)=>`@keyframes ${name}{`+Array.from({length:n+1},(_,i)=>`${+(100*i/n).toFixed(2)}%{${f(i/n)}}`).join('')+'}'
const ease=t=>(1-Math.cos(Math.PI*t))/2
const g=(id,stops,attr='')=>`<linearGradient id="${id}" x2="0" y2="1" ${attr}>${stops.map(([o,c,a])=>`<stop offset="${o}" stop-color="${c}"${a!==undefined?` stop-opacity="${a}"`:''}/>`).join('')}</linearGradient>`
const rg=(id,c,a)=>`<radialGradient id="${id}"><stop offset="0" stop-color="${c}" stop-opacity="${a}"/><stop offset=".45" stop-color="${c}" stop-opacity="${a*.32}"/><stop offset="1" stop-color="${c}" stop-opacity="0"/></radialGradient>`
const svg=`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${W} ${H}" preserveAspectRatio="xMidYMax slice"><style>
.wa0{fill:#c98a5c;opacity:.32}.wc0{fill:#5fa9b8;opacity:.3}.wp0{fill:#b9629a;opacity:.32}.wa1{fill:#f0a968;opacity:.5}.wc1{fill:#62c4cf;opacity:.42}.wp1{fill:#d86fae;opacity:.45}.wa2{fill:#ffbf7d;opacity:.72}.wc2{fill:#6fdbe2;opacity:.5}.wp2{fill:#ef7fbd;opacity:.55}
.r{fill:none;stroke:#b9cdf2;stroke-linecap:round}
${R.map((r,i)=>`.r${i}{opacity:${[.2,.27][i]};animation:rain${i} ${r.t}s steps(${r.t*FPS}) infinite;will-change:transform}@keyframes rain${i}{to{transform:translate(-${r.dx}px,${r.P}px)}}`).join('')}
.n{will-change:opacity}.n1{animation:glow 5s steps(5) infinite alternate}.n2{animation:glow 7s steps(7) -3s infinite alternate}
.st{opacity:0;animation:steam 8s steps(80) infinite;will-change:transform,opacity}.s0{opacity:.2}.s1{animation-delay:-3s}.s2{animation-delay:-6s}
.car{animation:fly 38s steps(2280) infinite;will-change:transform}.c2{animation:back 52s steps(3120) -20s infinite}
${seg('glow',10,t=>`opacity:${(1-.3*ease(t)).toFixed(3)}`)}
@keyframes steam{0%{transform:translateY(12px);opacity:0}30%{opacity:.3}100%{transform:translate(8px,-34px);opacity:0}}
@keyframes fly{from{transform:translateX(-80px)}to{transform:translateX(1720px)}}
@keyframes back{from{transform:translateX(1720px) scaleX(-1)}to{transform:translateX(-80px) scaleX(-1)}}
.cat-tail{transform-origin:88px 52px}.cat-head{transform-origin:-60px 50px}.cat-earL{transform-origin:-100px 2px}.cat-earR{transform-origin:-58px 0px}.cat-yawn{opacity:0;transform-origin:-81px 41px}.cat-eyes{opacity:0;transform-origin:-82px 28px}.cat-body,.cat-puff{transform-origin:0 60px}.cat-legs{transform:scaleY(0);transform-origin:0 56px}.cat-puff,.cat-rat{opacity:0}.cat-sniff{transform-origin:18px 0}/*cat*/
</style><defs>${g('sky',[[0,'#0b0a1c'],[.42,'#1c1338'],[.68,'#40204f'],[.86,'#7a3560'],[1,'#a34f62']])}${g('haze',[[0,'#7a3a6c',0],[1,'#8c4468',.6]])}${g('b0',[[0,'#2a1c48'],[1,'#5b2f5c']])}${g('b1',[[0,'#1c1437'],[1,'#3b2148']])}${g('b2',[[0,'#110d24'],[1,'#21142f']])}${g('sill',[[0,'#4a2c33'],[.12,'#33202c'],[1,'#17101c']])}${rg('gp','#ff5fae',.5)}${rg('gc','#3fd0dc',.42)}${rg('ga','#ffab5c',.62)}${rg('moon','#ffd9c0',.34)}</defs>
<rect width="${W}" height="${H}" fill="url(#sky)"/>${halo(1330,150,230,'moon')}<circle cx="1330" cy="150" r="46" fill="#f6dccb" opacity=".88"/><path d="M1270 162h150M1290 176h110" stroke="#1c1338" stroke-width="7" opacity=".35" stroke-linecap="round"/>
${city(0,520,120,44,92,'url(#b0)',.2,24)}<rect y="380" width="${W}" height="420" fill="url(#haze)" opacity=".55"/>
${car('c1',318,'#ffb36b')}${car('c2',392,'#ff6fb5')}
${city(1,520,215,70,140,'url(#b1)',.2,27)}<rect y="480" width="${W}" height="320" fill="url(#haze)" opacity=".4"/>
${city(2,700,330,120,190,'url(#b2)',.17,32)}
<path fill="#0d0a1c" d="M1392 470h88v330h-88zM1222 540h140v270h-140zM366 352h68v450h-68z"/>
${halo(1420,410,190,'gp')}${halo(1290,612,150,'gc',.8)}${halo(400,450,190,'gc',.9)}${halo(1530,640,150,'gp',.6)}
<g class="n n1">${at(1420,410,1.25,bowl)}${at(400,410,1.15,neon(sign,'#58dfe6',3.2))}</g><g class="n n2">${at(1290,600,.9,tape)}${neon('M1500 560V700M1514 560V700','#ff6fb5',2.6)}</g>
<g class="r r0">${rain(R[0].n,R[0].P,R[0].dx,R[0].len,R[0].w)}</g><g class="r r1">${rain(R[1].n,R[1].P,R[1].dx,R[1].len,R[1].w)}</g>
${drops}
<path fill="#0c0814" d="M0 0H${W}V20H0zM0 0H16V800H0zM1584 0H1600V800H1584zM196 0h14V800h-14zM1194 0h14V800h-14z"/><path fill="#ffb36b" opacity=".13" d="M16 20h3V800h-3zM210 20h2V800h-2z"/>
<rect y="786" width="${W}" height="114" fill="url(#sill)"/><path d="M0 787H${W}" stroke="#ffb878" stroke-width="2" opacity=".35"/>
${halo(350,640,420,'ga')}<ellipse cx="380" cy="818" rx="480" ry="60" fill="url(#ga)" opacity=".75"/>
${at(262,812,1.02,lamp)}${at(462,752,.98,catShade+catBack+catFront)}${rat}
${at(1262,806,1,books)}${at(1332,694,.98,mug)}
${at(1484,752,.96,`<path fill="#1f4a45" d="${plant}"/><path fill="#58a08c" opacity=".5" d="${plantL}"/><path fill="#7d4238" d="M-44 -4H44L34 66H-34Z"/><path fill="#ff9d6b" opacity=".25" d="M-44 -4H-28L-22 66H-34Z"/>`)}
${at(1130,14,1,`<path fill="none" stroke="#1f3f3c" stroke-width="3" d="${vine}"/><path fill="#285a51" d="${vl}"/>`)}
<g transform="translate(1332 690)">${steam}</g>
</svg>`.replace(/\n/g,'')
fs.writeFileSync(process.argv[2],'// Generated once and kept as a constant: a rainy neon city from a lamp-lit window.\nexport const NEON = '+JSON.stringify(svg)+'\n')
fs.writeFileSync('scene.html',`<!doctype html><body style="margin:0;background:#000"><style>body>svg{width:100vw;height:100vh;display:block}</style>${svg}`)
console.log(svg.length)
