import fs from 'fs'
const W=480,H=270
let seed=7;const rnd=()=>{seed=(seed*1664525+1013904223)>>>0;return seed/4294967296}
const ri=(a,b)=>a+Math.floor(rnd()*(b-a+1))
const layer=()=>{const g=new Map();const o={
 px(x,y,c){x=Math.round(x);y=Math.round(y);if(x>=0&&x<W&&y>=0&&y<H)g.set(y*W+x,c)},
 r(x,y,w,h,c){for(let j=0;j<h;j++)for(let i=0;i<w;i++)o.px(x+i,y+j,c)},
 art(x,y,rows,m){rows.forEach((s,j)=>[...s].forEach((k,i)=>{if(m[k])o.px(x+i,y+j,m[k])}))},
 out(){const by={},done=new Set()
  for(let y=0;y<H;y++)for(let x=0;x<W;x++){const k=y*W+x,c=g.get(k);if(!c||done.has(k))continue
   let w=1;while(x+w<W&&g.get(k+w)===c&&!done.has(k+w))w++
   let h=1;while(y+h<H){let ok=true;for(let i=0;i<w;i++)if(g.get(k+h*W+i)!==c||done.has(k+h*W+i)){ok=false;break}if(!ok)break;h++}
   for(let j=0;j<h;j++)for(let i=0;i<w;i++)done.add(k+j*W+i)
   const q=by[c]||(by[c]={d:'',x:0,y:0});q.d+=`m${x-q.x} ${y-q.y}h${w}v${h}h-${w}`;q.x=x;q.y=y+h}
  return Object.entries(by).map(([c,q])=>`<path class="${c}" d="${q.d.replace(/ -/g,'-')}"/>`).join('')},hide(over){for(const k of over.g.keys())g.delete(k)},g}
 return o}

const disc=(L,cx,cy,rx,ry,c)=>{for(let y=-Math.ceil(ry);y<=ry;y++){const w=Math.floor(rx*Math.sqrt(Math.max(0,1-(y*y)/((ry+.3)**2))));L.r(cx-w,cy+y,2*w+1,1,c)}}
// light is a few flat see-through rings, so it stays pixel art and costs next to nothing
const halo=(cx,cy,rx,ry,c,o,n=7)=>`<g class="${c}" fill-opacity="${o}">`+Array.from({length:n},(_,i)=>`<ellipse cx="${cx}" cy="${cy}" rx="${Math.round(rx*(1-i/n))}" ry="${Math.round(ry*(1-i/n))}"/>`).join('')+'</g>'
// ---- sky
const back=layer(),starsA=layer(),starsB=layer(),aur=layer()
const mx=398,my=62,R=19
for(let i=0;i<84;i++){const x=ri(0,W-1),y=ri(16,128);if((x-mx)**2+(y-my)**2>560)(i%2?starsA:starsB).px(x,y,'st')}
for(const [x,y] of [[112,52],[178,84],[246,38],[322,70],[150,30],[452,96]])for(const [i,j] of [[0,0],[1,0],[-1,0],[0,1],[0,-1]])(x%4?starsA:starsB).px(x+i,y+j,'st')
const curtain=(base,amp,f,ph,len,c)=>{for(let x=0;x<W;x+=3){const near=Math.min(1,Math.max(0,(Math.abs(x-mx)-26)/30)),k=near*(.55+.45*Math.sin(x*f*1.7+ph*2));if(k<.12)continue
 const y=Math.round(base+amp*Math.sin(x*f+ph)+amp*.35*Math.sin(x*f*2.7+ph)),l=Math.max(4,Math.round(len*k*(.62+.38*rnd())));aur.r(x,y-l,3,Math.ceil(l*.4),c[0]);aur.r(x,y-Math.ceil(l*.62),3,Math.ceil(l*.4),c[1]);aur.r(x,y-Math.ceil(l*.26),3,Math.ceil(l*.26),c[2])}}
curtain(100,10,.016,.6,46,['a3','a2','a1']);curtain(74,8,.02,2.4,30,['a3','a2','a1'])
for(let y=-R;y<=R;y++)for(let x=-R;x<=R;x++)if(x*x+y*y<=R*R+8)back.px(mx+x,my+y,(x+4)**2+(y+4)**2>R*R-6?'mo2':'mo')
for(const [x,y,w,h] of [[-8,-7,5,4],[-7,-8,3,1],[4,-10,4,3],[2,4,7,5],[3,3,4,1],[-11,6,4,3],[-3,12,4,2],[10,-2,2,2]])back.r(mx+x,my+y,w,h,'mo2')
// ---- mountains, hills, forest
const peaks=[[24,122,1.1],[92,138,.9],[150,112,1.15],[214,132,.9],[268,118,1.05],[330,136,.95],[384,126,1],[446,116,1.1]]
for(let x=0;x<W;x++){let t=999,pk=null;for(const [px,py,k] of peaks){const y=py+Math.abs(x-px)*.62*k+((x*5+px)%7>4?1:0);if(y<t){t=y;pk=[px,py,k]}}
 t=Math.round(t);const d=t-pk[1],cap=Math.max(0,13-d*.5)+((x*3)%5);for(let y=t;y<200;y++)back.px(x,y,y<t+cap&&d<22?(x<pk[0]+1?'q2':'q3'):(x<pk[0]?'q1':'q0'))}
const hill=(base,amp,f,ph)=>x=>Math.round(base-amp*(Math.sin(x*f+ph)*.6+Math.sin(x*f*2.3+ph*2)*.4))
const h1=hill(176,9,.019,1.2),h2=hill(196,8,.023,3.4),h3=hill(224,5,.018,.6)
const pine=(L,x,base,h,c,hi,s)=>{let y=base-h,w=0,n=0,t=0;while(y<base){L.r(x-w,y,2*w+1,1,c);if(hi&&w>1)L.r(x+1+(w>>2),y,w-1-(w>>2),1,hi)
  if(s&&w>0){if(h>34){if(n<2){L.r(x-w,y,Math.max(1,Math.round(w*(n?.3:.62))),1,s);L.r(x+w-Math.round(w*.3),y,Math.round(w*.3)+1,1,s)}}else if(n<2)L.r(x-w,y,Math.max(1,w),1,s)}
  n++;if(n%2===0)w++;if(n>=(h>34?7+(t>>1):6)){n=0;t++;w=Math.max(1,w-(h>34?2:1))}y++}
 if(h>34)L.r(x-2,base,4,5,'tr')}
for(let x=0;x<W;x++)back.r(x,h1(x),1,H-h1(x),'m1')
for(let x=2;x<W;x+=ri(5,9))pine(back,x,h1(x)+3,ri(11,20),'p0','','')
for(let x=3;x<W;x+=ri(8,14))if(x<96||x>204)pine(back,x,h2(x)+3,ri(18,30),'p1','','p1s')
for(let x=0;x<W;x++){const t=h2(x);back.r(x,t,1,H-t,'m2');back.r(x,t,1,2,'m2s')}
// village asleep on the far hill
const lit=layer()
const house=(x,w,h,roof)=>{const y=h2(x+(w>>1))+2;back.r(x,y-h,w,h,'v1');for(let i=0;i<=w/2;i++){back.r(x-1+i,y-h-i-1,w+2-2*i,1,i<2?'v2':'m2s');}back.r(x-1,y-h-1,w+2,1,'m2s');for(let i=2;i<w-2;i+=4)lit.r(x+i,y-h+2,2,2,'li')}
house(112,10,7);house(126,13,8);house(156,11,7);house(171,14,8);house(188,9,6)
{const x=143,y=h2(146)+2;back.r(x,y-14,8,14,'v1');for(let i=0;i<9;i++)back.r(x+(i>>1),y-15-i,8-2*(i>>1),1,'v2');back.r(x+3,y-27,2,4,'m2s');back.r(x+2,y-26,4,1,'m2s');lit.r(x+3,y-10,2,4,'li')}
for(const x of [104,122,152,168,186,199])pine(back,x,h2(x)+4,ri(12,18),'p1','','p1s')
// ---- near ground
const fr=layer()
for(let x=0;x<W;x++){const t=h3(x);for(let y=t;y<H;y++)fr.px(x,y,y<t+3?'g1':y<t+15+((x>>2)%3)+Math.round(3*Math.sin(x*.05))?'g2':'g3')}
for(let i=0;i<70;i++)fr.r(ri(0,W-6),ri(244,268),ri(2,6),1,i%3?'g2':'g1')
for(let i=0;i<26;i++)fr.r(ri(0,W-8),ri(248,268),ri(4,9),1,'g4')
pine(fr,80,h3(80)+3,72,'p2','p3','p2s');pine(fr,46,h3(46)+6,96,'p2','p3','p2s');pine(fr,62,h3(62)+13,122,'p2','p3','p2s');pine(fr,98,h3(98)+3,36,'p2','p3','p2s')
pine(fr,474,h3(474)+1,84,'p2','p3','p2s')
// cabin
const cx=360,cy=236,cw=66
fr.r(cx,cy-34,cw,34,'w1');for(let y=cy-31;y<cy;y+=5){fr.r(cx,y,cw,1,'w2');fr.r(cx,y+1,cw,1,'w0')}
fr.r(cx,cy-34,3,34,'w2');fr.r(cx+cw-3,cy-34,3,34,'w2')
for(let i=0;i<27;i++){fr.r(cx-6+i,cy-35-i,cw+12-2*i,1,i%5===4?'r2':'r1');if(i%5===2)for(let x=cx-4+i+(i%2)*4;x<cx+cw+4-i;x+=9)fr.r(x,cy-35-i,2,1,'r2')}
for(let i=0;i<27;i++){fr.r(cx-6+i,cy-38-i,7,4,'g1');fr.r(cx+cw-1-i,cy-38-i,7,4,'g1');fr.r(cx-6+i,cy-35-i,4,1,'g2');fr.r(cx+cw+2-i,cy-35-i,4,1,'g2')}
fr.r(cx+20,cy-65,cw-40,4,'g1');fr.r(cx-6,cy-34,cw+12,1,'w2')
for(let x=cx-5;x<cx+cw+6;x+=3)fr.r(x,cy-33,1,1+((x*7)%5>>1)+((x*3)%7>4?2:0),'ic')
fr.r(cx+47,cy-76,11,20,'b1');fr.r(cx+47,cy-56,11,2,'g1');for(let y=cy-73;y<cy-58;y+=4){fr.r(cx+47,y,11,1,'b2');fr.r(cx+50+((y>>2)%2)*3,y+1,1,3,'b2')}fr.r(cx+45,cy-79,15,4,'g1');fr.r(cx+45,cy-76,15,1,'g2')
const win=(x,y,w,h)=>{fr.r(x-2,y-2,w+4,h+4,'w2');fr.r(x,y,w,h,'li');fr.r(x,y,w,2,'li2');fr.r(x,y+h-3,w,3,'li3');fr.r(x-3,y+h+2,w+6,2,'g1')}
const bars=(L,x,y,w,h)=>{L.r(x+(w>>1),y,1,h,'w2');L.r(x,y+(h>>1),w,1,'w2')}
win(cx+7,cy-25,13,13);bars(fr,cx+7,cy-25,13,13);win(cx+46,cy-25,13,13);bars(fr,cx+46,cy-25,13,13);win(cx+29,cy-54,9,9);bars(fr,cx+29,cy-54,9,9)
fr.r(cx+46,cy-25,3,9,'cu');fr.r(cx+56,cy-25,3,9,'cu');fr.r(cx+7,cy-25,2,8,'cu');fr.r(cx+18,cy-25,2,8,'cu')
fr.r(cx+26,cy-25,16,25,'w2');fr.r(cx+28,cy-23,12,23,'dr');fr.r(cx+33,cy-23,1,23,'dr2');fr.r(cx+38,cy-10,1,2,'ye');fr.r(cx+31,cy-9,5,0,'dr2')
fr.art(cx+30,cy-20,['..ggggg..','.gGgggGg.','gg.....gg','gG.....gg','gg.....Gg','.ggrrrgg.','..grrrg..','...r.r...'],{g:'tg',G:'tg3',r:'rd'})
fr.r(cx+22,cy,24,2,'g1');fr.r(cx+20,cy+2,28,2,'g2')
// firewood by the wall
for(const [x,y] of [[0,0],[4,0],[8,0],[2,-4],[6,-4]]){fr.r(cx+cw+x-1,cy-4+y,4,4,'w2');fr.r(cx+cw+x,cy-3+y,2,2,'lo2')}fr.r(cx+cw+1,cy-9,8,1,'g1')
// path of footprints from the door
for(let i=0;i<11;i++)fr.r(cx+31-i*3+(i%2)*5,cy+7+i*2.6,3,1,'g4')
// christmas tree
const tx=450,tb=250;let y=tb-72
for(let s=0;s<5;s++){let w=2+s*3;for(let k=0;k<13;k++){fr.r(tx-w,y,2*w+1,1,k>10?'tg2':'tg');fr.r(tx+(w>>1),y,w-(w>>1)+1,1,'tg2');if(k>1&&k<10)fr.r(tx-w+2,y,Math.max(1,w>>2),1,'tg3');if(k%2)w++;y++}
 for(let q=-w+1;q<=w;q+=4)fr.r(tx+q-1,y-1,2,1,'g1');fr.r(tx-w,y-2,4,1,'g1');fr.r(tx+w-4,y-2,4,1,'g1')
 for(let q=-w+3;q<w-2;q++)fr.px(tx+q,y-5-Math.round(2.2*Math.sin((q+w)/(2*w)*Math.PI)*-1)-3,'ga')}
fr.r(tx-3,y,6,7,'tr')
const gift=(x,y,w,h,c,r)=>{fr.r(x,y,w,h,c);fr.r(x+(w>>1)-1,y,2,h,r);fr.r(x,y+(h>>1),w,1,r);fr.r(x+(w>>1)-3,y-2,2,2,r);fr.r(x+(w>>1)+1,y-2,2,2,r)}
gift(tx-24,y+1,11,9,'rd','ye');gift(tx+9,y,12,8,'bl','g1');gift(tx-10,y+5,9,7,'ye','rd');gift(tx+2,y+6,8,6,'gn','rd')
// snowman, turned towards the path
const sx=351,sb=258
disc(fr,sx,sb-8,10,8,'sws');disc(fr,sx-1,sb-9,9,7,'sw');disc(fr,sx,sb-20,7,6,'sws');disc(fr,sx-1,sb-21,6,5,'sw');disc(fr,sx,sb-30,6,5,'sws');disc(fr,sx-1,sb-31,5,4,'sw')
fr.r(sx-6,sb-36,12,2,'k');fr.r(sx-4,sb-43,8,7,'k');fr.r(sx-4,sb-38,8,2,'rd');fr.r(sx-3,sb-44,6,1,'g1')
fr.r(sx-4,sb-32,1,2,'k');fr.r(sx+1,sb-32,1,2,'k');fr.r(sx-2,sb-30,1,1,'or');fr.r(sx-7,sb-30,5,1,'or');fr.r(sx-6,sb-29,3,1,'or')
for(const [i,j] of [[-4,-28],[-3,-27],[-2,-27],[-1,-27],[0,-28]])fr.px(sx+i,sb+j,'k')
fr.r(sx-6,sb-26,13,2,'rd');fr.r(sx+2,sb-24,3,8,'rd');fr.r(sx+2,sb-18,3,1,'ye');fr.r(sx-2,sb-21,1,1,'k');fr.r(sx-2,sb-17,1,1,'k');fr.r(sx-2,sb-12,1,1,'k')
for(const [i,j] of [[7,-21],[8,-22],[9,-23],[10,-24],[11,-25],[11,-27],[12,-25],[13,-26]])fr.px(sx+i,sb+j,'w2')
for(const [i,j] of [[-8,-20],[-9,-19],[-10,-18],[-11,-17],[-12,-17],[-11,-15]])fr.px(sx+i,sb+j,'w2')
// camp: a log to sit on, the fire's ring of stones
const fx=122,fy=247
fr.r(fx-32,fy-7,20,7,'lo');fr.r(fx-32,fy-7,20,2,'g1');fr.r(fx-31,fy-3,17,1,'w2');disc(fr,fx-12,fy-4,2,3,'lo2');fr.px(fx-12,fy-4,'w2')
fr.art(fx-27,fy-13,['.g.g....','g.g.....','rrrrr...','rrrrrrr.','rrrrr.r.','rrrrrrr.','.rrr....'],{r:'rd',g:'g1'})
for(const [x,y,w] of [[-13,-2,5],[-8,0,5],[-2,1,5],[4,0,5],[9,-2,5]]){fr.r(fx+x,fy+y,w,3,'ro');fr.r(fx+x+1,fy+y-1,w-2,1,'ro2');fr.r(fx+x,fy+y,w-2,1,'ro2')}
fr.r(fx-7,fy-4,14,3,'lo');fr.r(fx-5,fy-5,3,1,'lo');fr.r(fx+3,fy-5,4,1,'lo');fr.r(fx-7,fy-4,2,2,'lo2');fr.r(fx+5,fy-4,2,2,'lo2')
const flames=[[0,.2,1],[2.1,-1,.9],[4.2,.9,.95]].map(([ph,lean,tall],i)=>{const L=layer(),tongue=(ox,h,w,c,k)=>{for(let q=0;q<h;q++){const u=q/h,hw=w*1.28*(1-u)**1.15*(.72+1.35*u),x=ox+lean*u*u*4+Math.sin(u*5+ph+k)*1.3*u;if(hw>=.4)L.r(fx+Math.round(x-hw),fy-4-q,Math.max(1,Math.round(hw*2)),1,c)}}
 const H=k=>Math.round(k*tall);tongue(-5,H(15),3.2,'z1',1);tongue(5,H(12),3,'z1',3);tongue(0,H(25),6.4,'z1',0);tongue(-4,H(9),2.2,'z2',1);tongue(4,H(8),2.2,'z2',3);tongue(0,H(19),5,'z2',0);tongue(0,H(13),3.8,'z3',0);tongue(0,H(8),2.4,'z4',0)
 for(const [x,y] of [[-6,18],[7,16],[2,26]])L.px(fx+x+i*(x>0?-1:1),fy-y-i*2,'z2');return `<g class="fl l${i}">${L.out()}</g>`}).join('')
const embers=[[-3,0],[2,1],[0,2]].map(([x,i])=>`<path class="em e${i} z3" d="M${fx+x} ${fy-22}h1v1h-1z"/>`).join('')
// ---- fox, drawn as whole frames like a sprite sheet
const FM={O:'fo',S:'fo2',H:'fo3',D:'fk',W:'fw',V:'fw2',I:'fi',K:'fk',N:'fk',E:'fe',M:'mm',P:'mp',F:'fw'}
const X=138,G=250
const foxBody=(()=>{const L=layer();disc(L,X+27,G,24,2,'sh');disc(L,X+28,G-9,17,9,'fo2');disc(L,X+27,G-11,16,8,'fo');for(let x=-13;x<=10;x++){const t=Math.floor(8*Math.sqrt(1-(x/16)**2));L.px(X+27+x,G-11-t,'fo3')}disc(L,X+12,G-5,7,5,'fo2');L.r(X+22,G-7,1,5,'fo2');disc(L,X+36,G-6,7,6,'fo2');disc(L,X+36,G-7,6,5,'fo');return L.out()})()
const tail=(pts,tip)=>{const L=layer();pts.forEach(([x,y,r],i)=>disc(L,X+x,G+y,r,r-1,i>=pts.length-tip?'fw':'fo2'));pts.forEach(([x,y,r],i)=>disc(L,X+x,G+y-1,r-1,Math.max(1,r-2),i>=pts.length-tip?'fw':'fo'));return L.out()}
const tails=[tail([[44,-5,3],[42,-3,4],[38,-3,4],[34,-3,4],[30,-3,4],[26,-2,4],[23,-2,3],[21,-2,3]],3),tail([[44,-5,3],[42,-4,4],[38,-4,4],[34,-5,4],[30,-6,4],[27,-8,4],[25,-10,3],[24,-12,3]],3),tail([[44,-5,3],[42,-4,4],[38,-3,4],[34,-4,4],[30,-4,4],[26,-5,4],[23,-6,3],[21,-7,3]],3)]
const EAR=['.D...........D.','.DD.........DD.','.DID.......DID.','.HIIO.....OIIS.','.HIIOOOOOOOIIS.'],TW=['.D.............','.DD..........DD','.DID.......DDIO','.HIIO.....OIIO.','.HIIOOOOOOOIOS.'],TL=['.............D.','DD..........DD.','OIDD.......DID.','.OIIO.....OIIS.','.HOIOOOOOOOIIS.'],FLAT=['...............','...............','DD...........DD','OIDD.......DDIS','.OIIOOOOOOOIIS.']
const TOP=['.HOOOOOOOOOOOS.','HOOOOOOOOOOOOOS','HOOOOOOOOOOOOOS'],JAW=['WWWOOOOOOOOOWWV','.WWWWOOOOOWWWV.','..WWWWNNNWWWV..','...WWWWNWWWV...','.....WWWWV.....']
const SHUT=['HKOOKOOOOOKOOKS','WOKKOOOOOOOKKOV'],HALF=['HOOOOOOOOOOOOOS','WEKEOOOOOOOEKEV'],MID=['HEKEOOOOOOOEKES','WEKEOOOOOOOEKEV'],LEFT=['HKEEOOOOOOOKEES','WKEEOOOOOOOKEEV'],RIGHT=['HEEKOOOOOOOEEKS','WEEKOOOOOOOEEKV']
const YS=['WWWOOONNNOOOWWV','.WWWWOWNWOWWWV.','..WWWWMMMWWWV..','...WWWWWWWWV...','.....WWWWV.....'],YB=['WWWOOONNNOOOWWV','.WWWOFMMMFOWWV.','..WWWMMMMMWWV..','...WWMPPPMWV...','...WWMPPPMWV...','....WWWWWWV....']
const heads=[[EAR,SHUT,JAW,0],[TW,SHUT,JAW,0],[TL,SHUT,JAW,0],[EAR,HALF,JAW,3],[EAR,MID,JAW,5],[EAR,LEFT,JAW,5],[EAR,RIGHT,JAW,5],[FLAT,SHUT,YS,5],[FLAT,SHUT,YB,7]].map(([e,i,j,up])=>{const L=layer(),a=[...e,...TOP,...i,...j];L.art(X+3,G-15-up,a,FM);return L.out()})
const fox=`${foxBody}${tails.map((t,i)=>`<g class="fox-tail-${i}">${t}</g>`).join('')}${heads.map((t,i)=>`<g class="fox-head-${i}">${t}</g>`).join('')}`
// ---- small moments: a shooting star, the sleigh, the cat at the window
const star=`<g class="sky-star"><path class="st" d="M150 58h3v1h-3zM147 57h3v1h-3z"/><path class="st" opacity=".6" d="M143 56h4v1h-4zM139 55h4v1h-4z"/><path class="st" opacity=".3" d="M133 54h6v1h-6zM127 53h6v1h-6z"/></g>`
const sleigh=(()=>{const L=layer(),deer=(x,y,red)=>{L.art(x,y,['......b.b.','.....bb.b.','......bbb.','......bbbn','.bbbbbbb..','bbbbbbb...','.b.b..b.b.','b..b..b..b'],{b:'dk',n:red?'rd':'dk'})}
 L.art(2,24,['..............ww..','..ww.........rrw..','.lllw.......rrff..','lllll.......wwww..','lllllr.....rrwrr..','.lllrr....rrrrrr..','rrrrrrrrrrrrrrrr.y','.rrrrrrrrrrrrrr.y.','..y..........y.y..','.yyyyyyyyyyyyyy...'],{r:'rd',w:'sw',f:'fc',l:'lo',y:'ye'})
 L.r(20,29,8,1,'ye');L.r(38,28,5,1,'ye');L.r(53,27,4,1,'ye');deer(28,25);deer(43,24);deer(57,23,1);return `<g class="sky-sleigh">${L.out()}</g>`})()
const pane=(()=>{const L=layer();L.art(cx+9,cy-20,['.k...k...','.kk.kk...','.kkkkk...','.kekek...','.kkkkk...','..kkkkk..','..kkkkkk.','..kkkkkkk','..kkkkkkk'],{k:'k',e:'ye'});return L.out()})()
const visitor=`<g clip-path="url(#pane)"><g class="sky-cat">${pane}</g></g>`
// ---- lights: tree, eaves, garland
const LC=['rd','ye','bl','gn'],A=layer(),B=layer(),gA=layer(),gB=layer(),gar=layer();let n=0,glows={rd:'',ye:'',bl:'',gn:''}
const bulb=(La,Lb,x,y,h,g)=>{const c=LC[n%4];(n%2?La:Lb).r(x,y,2,h,c);if(g)glows[c]+=`M${x-1} ${y-2}h4v${h+4}h-4zM${x-2} ${y-1}h6v${h+2}h-6z`;n++}
for(const [x,y] of [[-1,9],[-4,20],[3,22],[-6,32],[0,30],[6,34],[-10,45],[-3,43],[4,46],[10,48],[-14,59],[-7,57],[0,60],[7,58],[14,61]])bulb(A,B,tx+x,tb-72+y,2,1)
for(let x=cx-3;x<cx+cw+4;x+=6)bulb(A,B,x,cy-32+((x/6|0)%2),2,1)
for(let x=0;x<W;x++){const u=(x%80)/80,yy=Math.round(16+4*13*u*(1-u));gar.r(x,yy,1,1,'wi');if(x%10===5){gar.r(x,yy+1,2,1,'wi');bulb(gA,gB,x,yy+2,3,1)}}
const treetop=layer();treetop.art(tx-5,tb-81,['.....y.....','.....y.....','....yYy....','yyyyyYyyyyy','.yyyYYYyyy.','..yyYYYyy..','..yyyyyyy..','.yyy...yyy.','.y.......y.'],{y:'ye',Y:'li2'})
// ---- snow: each layer is only as tall as the view plus one repeat, to stay in the browser's tile budget
const P=[135,135,135]
const drops=(cnt,s,P)=>{let d='';for(let i=0;i<cnt/2;i++){const x=ri(-10,W+8),y=ri(0,P-s);for(let k=-1;k<2;k++)d+=`M${x} ${y+k*P}h${s}v${s}h-${s}z`}return d}
const flake=(n,body)=>`<g class="f${n}d" shape-rendering="geometricPrecision"><g class="f${n}">${body}</g></g>`
const flakes=[[150,1],[84,2],[28,3]].map(([c,s],i)=>flake(i+1,`<path class="c${i+1}" d="${drops(c,s,P[i])}"/>`)).join('')
const band=[[0,'k0'],[44,'k1'],[78,'k2'],[106,'k3'],[128,'k4'],[146,'k5']]
let sky='',pat=''
band.forEach(([y,c],i)=>{sky+=`<rect class="${c}" y="${y}" width="${W}" height="${(band[i+1]?.[0]??H)-y}"/>`;if(i){pat+=`<pattern id="d${i}" width="2" height="2" patternUnits="userSpaceOnUse"><path class="${c}" d="M0 0h1v1h-1zM1 1h1v1h-1z"/></pattern>`;sky+=`<rect y="${y-8}" width="${W}" height="8" fill="url(#d${i})"/>`}})
const smoke=[0,1,2].map(i=>`<g class="sm s${i}" shape-rendering="geometricPrecision"><path d="M${cx+50} ${cy-88-i*12}h${6+i}v${4+i}h-${6+i}zM${cx+49} ${cy-87-i*12}h${8+i}v${2+i}h-${8+i}z"/></g>`).join('')
const dark={k0:'#0d1128',k1:'#131936',k2:'#1a2145',k3:'#262a56',k4:'#383464',k5:'#54406f',a1:'#5fe0b4',a2:'#3fa5a8',a3:'#6a63b8',st:'#d3d9f6',mo:'#f6eed2',mo2:'#dccfae',q0:'#272c57',q1:'#30376a',q2:'#8d9bd0',q3:'#616da6',m1:'#2c3466',m2:'#414c86',m2s:'#7482bd',v1:'#3a2f52',v2:'#2b2546',p0:'#232b55',p1:'#1b2549',p1s:'#5a68a4',p2:'#10303a',p3:'#0c2430',p2s:'#b4c5e8',tr:'#38232f',g1:'#dfe8fa',g2:'#a9b7e0',g3:'#8695c9',g4:'#7381b7',w0:'#7d4c40',w1:'#6b4038',w2:'#402636',r1:'#54304a',r2:'#402540',b1:'#7a3f48',b2:'#552c3a',li:'#ffc963',li2:'#ffe9a6',li3:'#f0a64c',cu:'#c4505a',dr:'#96323f',dr2:'#6e2434',ic:'#c9dcfa',sm:'#7d86b8',wi:'#090d1c',dk:'#8a6a5c',sh:'#6f7db3'}
const light={k0:'#a3bbde',k1:'#b0c6e4',k2:'#bfd2eb',k3:'#cddcf0',k4:'#dbe5f3',k5:'#eae6ef',a1:'#c9ecdf',a2:'#c4dcf3',a3:'#dccff0',st:'#d3e0f1',mo:'#fdf3d8',mo2:'#f3e3bd',q0:'#a9bbdc',q1:'#b8c8e4',q2:'#f8fbff',q3:'#dde7f5',m1:'#b3c5e2',m2:'#d6e1f1',m2s:'#f4f8fe',v1:'#a98a8c',v2:'#8a6f7d',p0:'#9db4d2',p1:'#7f9dbb',p1s:'#eef4fc',p2:'#3c6f6a',p3:'#30605e',p2s:'#f4f8fe',tr:'#6b4a44',g1:'#ffffff',g2:'#e8effa',g3:'#d6e1f3',g4:'#c3d2ea',w0:'#b87a58',w1:'#a86a4c',w2:'#6d4139',r1:'#8a4a52',r2:'#743c47',b1:'#b3605a',b2:'#8a4748',li:'#ffd877',li2:'#fff0bd',li3:'#f8b963',cu:'#d4606a',dr:'#b23a48',dr2:'#8c2c3a',ic:'#d5e6fb',sm:'#f2f6fd',wi:'#4c5f7e',dk:'#7a5746',sh:'#b9c9e4'}
const both={tg:'#2c7a54',tg2:'#1f5c48',tg3:'#4a9a66',ga:'#d9a94a',rd:'#e0485a',ye:'#ffd35c',bl:'#5aa9e6',gn:'#6fce7c',k:'#231f35',or:'#f08a3c',sw:'#f5f8ff',sws:'#b7c4e6',lo:'#5e3a34',lo2:'#c08a5c',ro:'#565a7e',ro2:'#8a90b8',z1:'#e2502f',z2:'#f58a35',z3:'#ffc24f',z4:'#fff1b0',fo:'#d8713a',fo2:'#a94f32',fo3:'#f5a15c',fk:'#33202e',fw:'#f7ebe0',fw2:'#cdb4b8',fi:'#7d3f45',fe:'#ffd766',mm:'#5a1a2c',mp:'#e87f92',fc:'#f0b793',warm:'#ffa347',hm:'#f6e6c0'}
// Motion advances on one shared 60-a-second clock (steps), so a 180 Hz screen draws 60 frames and not 180.
const FPS=60
const seg=(name,n,f)=>`@keyframes ${name}{`+Array.from({length:n+1},(_,i)=>`${+(100*i/n).toFixed(2)}%{${f(i/n)}}`).join('')+'}'
const ease=t=>(1-Math.cos(Math.PI*t))/2
const fall=[20,12.5,8],drift=[13,9,11]
const anim=[0,1,2].map(i=>`.f${i+1}{animation:fall${i} ${fall[i]}s steps(${fall[i]*FPS}) infinite;will-change:transform}.f${i+1}d{animation:drift ${drift[i]}s steps(${drift[i]*FPS/10}) infinite ${i===1?'alternate-reverse':'alternate'}}`).join('')
 +`.ta,.tb{animation:glow 4s steps(6) infinite alternate;will-change:opacity}.tb{animation-delay:-4s}`
 +`.a3{fill-opacity:.4}.a2{fill-opacity:.7}.au{opacity:.34;animation:aurora 14s steps(14) infinite alternate;will-change:opacity}`
 +`.warmth{animation:warmth 3s steps(6) infinite alternate;will-change:opacity}`
 +`.fl{opacity:0;animation:flame 1.5s steps(1) infinite}.l0{opacity:1}.l1{animation-delay:-1s}.l2{animation-delay:-.5s}`
 +`.em{opacity:0;animation:ember 5s steps(30) infinite;will-change:transform,opacity}.e1{animation-delay:-1.7s}.e2{animation-delay:-3.3s}`
 +`.sm{animation:puff 9s steps(${9*FPS/4}) infinite;will-change:transform,opacity}.s1{animation-delay:-3s}.s2{animation-delay:-6s}`
 +[1,2].map(i=>`.fox-tail-${i}`).concat([1,2,3,4,5,6,7,8].map(i=>`.fox-head-${i}`),['.sky-star','.sky-sleigh','.sky-cat']).join(',')+'{opacity:0}'
const kf=seg('drift',10,t=>`transform:translateX(${(-9+18*ease(t)).toFixed(2)}px)`)
 +seg('glow',10,t=>`opacity:${(1-.55*ease(t)).toFixed(3)}`)
 +seg('aurora',4,t=>`opacity:${(.4-.2*ease(t)).toFixed(3)}`)
 +seg('warmth',4,t=>`opacity:${(1-.28*ease(t)).toFixed(3)}`)
 +'@keyframes flame{0%{opacity:1}33.34%,100%{opacity:0}}'
 +'@keyframes ember{0%{transform:translate(0,4px);opacity:0}15%{opacity:1}60%{transform:translate(4px,-16px);opacity:.8}100%{transform:translate(1px,-34px);opacity:0}}'
 +'@keyframes puff{0%{transform:translate(0,10px);opacity:0}25%{transform:translate(3px,2px);opacity:.5}50%{transform:translate(6px,-6px);opacity:.33}75%{transform:translate(9px,-14px);opacity:.17}100%{transform:translate(12px,-22px);opacity:0}}'
const css=o=>Object.entries(o).map(([k,v])=>`.${k}{fill:${v}}`).join('')
const svg=`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${W} ${H}" preserveAspectRatio="xMidYMax slice" shape-rendering="crispEdges"><style>
${css(both)}${css(light)}.c1,.c2,.c3{fill:#ffffff}.c1{fill-opacity:.7}.c2{fill-opacity:.85}
@media (prefers-color-scheme: dark){${css(dark)}.c1{fill:#8d98cc}.c2{fill:#c3ccec}.c3{fill:#eef2ff}}
.sm{opacity:.45}
${anim}
${P.map((p,i)=>`@keyframes fall${i}{to{transform:translateY(${p}px)}}`).join('')}
${kf}
/*life*/
</style><defs><clipPath id="pane"><path d="M${cx+7} ${cy-25}h13v13h-13z"/></clipPath>${pat}</defs>${sky}${(back.hide(fr),back.out())}${halo(mx,my,50,50,'hm',.022,8)}${lit.out()}${halo(150,188,60,20,'warm',.03,6)}${fr.out()}${halo(cx+13,cy-18,24,20,'warm',.035)}${halo(cx+52,cy-18,24,20,'warm',.035)}${halo(cx+33,cy+8,56,10,'warm',.04)}${halo(tx,tb-34,36,48,'warm',.022)}${gar.out()}<g opacity=".2">${Object.entries(glows).map(([c,d])=>`<path class="${c}" d="${d}"/>`).join('')}</g>${treetop.out()}<g class="au">${aur.out()}</g>${[['ta',starsA],['tb',starsB],['ta',A],['tb',B],['ta',gA],['tb',gB]].map(([c,l])=>`<g class="${c}">${l.out()}</g>`).join('')}${star}${sleigh}${visitor}${smoke}${fox}${flames}<g class="warmth">${halo(fx+4,fy-8,76,42,'warm',.036,10)}</g>${embers}${flakes}</svg>`
fs.writeFileSync(process.argv[2]||'build/hooks/scene.ts','// Generated once and kept as a constant: a snowy pixel art evening, with a fox by the fire.\nexport const SCENE = '+JSON.stringify(svg)+'\n')
fs.writeFileSync('scene.html',`<body style="margin:0"><style>body>svg{width:100vw;height:100vh;display:block}</style>${svg}`)
console.log(svg.length)
