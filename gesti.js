/* Cafausica — i gesti: guida animata per chi usa un metodo per la prima volta.
   Un passaggio alla volta, disegnato su tela. Espone window.GESTI. */
(function(){
"use strict";
// Cafausica · i gesti. Disegni comuni: ogni funzione disegna un oggetto su una tela di 240 × 250 unità.
const W=240, H=250, TAU=Math.PI*2;
let g, CX=86, ROT=0, KZ=1;
const cl=(x,a=0,b=1)=>Math.max(a,Math.min(b,x)), ph=(t,a,b)=>{const x=cl((t-a)/(b-a));return x*x*(3-2*x)}, mix=(a,b,k)=>a+(b-a)*k;
// ON = ciò che usi adesso, OFF = il resto, H2O = acqua, COF = caffè, FUOCO = fuoco e punti a cui badare
const TEMI={
scuro:{ON:'#FFFFFF',OFF:'#77746F',CARTA:'#EFECE6',CARTA2:'#B9B4AB',VETRO:'#1B1A19',CORPO:'#4A4743',SCURO:'#2B2927',BUCO:'#141312',BG:'#000000',TESTO:'#D8D5D0',FUOCO:'#E8B65A',LEGNO:'#A98A66',ALU:'#A19D96',TERRA:'#6B564B',NERO:'#2A2725',INK:'#0E0C0B',METALLO:'#8F8B85',FILO:'#CBE4E2',LUCE:'rgba(255,255,255,.13)',H2O:['#A3C9C7','#CBE4E2'],COF:['#8B6246','#AB8061'],TE:['#5E4332','#7C5B45']},
chiaro:{ON:'#2A1C16',OFF:'#A79F97',CARTA:'#FFFFFF',CARTA2:'#D9D4CC',VETRO:'#F4F3F1',CORPO:'#F1EFEB',SCURO:'#B4ADA5',BUCO:'#8D857D',BG:'#E4E3E0',TESTO:'#5C514B',FUOCO:'#C07A00',LEGNO:'#B89F84',ALU:'#E9E6E1',TERRA:'#C2A28F',NERO:'#4A423D',INK:'#2A1C16',METALLO:'#8F8B85',FILO:'#6FA9A6',LUCE:'rgba(42,28,22,.10)',H2O:['#8FC0BD','#B9DCDA'],COF:['#8B6246','#AB8061'],TE:['#5E4332','#7C5B45']}};
let ON,OFF,CARTA,CARTA2,VETRO,CORPO,SCURO,BUCO,BG,TESTO,FUOCO,LEGNO,ALU,TERRA,METALLO,FILO,LUCE,H2O,COF,TE,NERO,INK;
function tema(k){({ON,OFF,CARTA,CARTA2,VETRO,CORPO,SCURO,BUCO,BG,TESTO,FUOCO,LEGNO,ALU,TERRA,METALLO,FILO,LUCE,H2O,COF,TE,NERO,INK}=TEMI[k])}
tema('scuro');
let EN=0; const L=(it,en)=>EN?en:it;
const st=(c,w=3)=>{g.strokeStyle=c;g.lineCap=g.lineJoin='round';if(w<3.7){g.save();g.rotate(-.7);g.scale(1,.5);g.lineWidth=w>2.2?w*1.02:w*1.15;g.stroke();g.restore()}else{g.lineWidth=w;g.stroke()}}, fl=c=>{g.fillStyle=c;g.fill()};
const ell=(x,y,a,b,f,s,w)=>{g.beginPath();g.ellipse(x,y,Math.max(a,.1),Math.max(b,.1),0,0,TAU);if(f)fl(f);if(s)st(s,w)};
const poly=(p,close)=>{g.beginPath();p.forEach(([x,y],i)=>i?g.lineTo(x,y):g.moveTo(x,y));if(close)g.closePath()};
const line=(p,c,w)=>{poly(p);st(c,w)};
const txt=(s,x,y,z,c,al='center')=>{g.font=`700 ${z}px 'Atkinson Next',Atk,system-ui,sans-serif`;g.textAlign=al;g.fillStyle=c;g.fillText(s,x,y)};
const arrow=(x,y,a,z,c)=>{g.save();g.translate(x,y);g.rotate(a);poly([[z,0],[-z*.7,-z*.85],[-z*.7,z*.85]],1);fl(c);g.restore()};
const at=(dx,dy,f)=>{g.save();g.translate(dx,dy);f();g.restore()};
const mid=f=>{KZ=.76;at(120-CX,0,f);KZ=1};
// come mid, ma un po' a sinistra: così il bollitore ci sta intero
const midS=f=>{KZ=.76;at(104-CX,0,f);KZ=1};
const tube=(p,c,w,f=CORPO)=>{p();st(c,w);p();g.strokeStyle=f;g.lineWidth=w-4.4;g.stroke();if(w>8&&f!=BG){p();g.save();g.strokeStyle='rgba(255,255,255,.32)';g.lineWidth=1.1;g.stroke();g.restore()}};
// caso ripetibile: lo stesso tratto resta fermo da un fotogramma all'altro
const caso=i=>{const x=Math.sin(i*127.1+11.7)*43758.5453;return x-Math.floor(x)};
// tratteggio a incisione su un volume tondo: archi che seguono la curva, fitti in ombra, radi verso la luce.
// wf(y) = mezza larghezza a quell'altezza, passo = distanza fra i tratti
const vol=(path,x0,x1,k=1,o={})=>{const xc=(x0+x1)/2,R=Math.abs(x1-x0)/2,dir=x1>x0?1:-1,vetro=o.vetro||k<.9,p=o.passo||(vetro?4.2:3.1);g.save();path();g.clip();
  if(!vetro){const l=g.createLinearGradient(x0,0,x1,0),n=BG=='#000000'?1:.5;[[0,`rgba(0,0,0,${.16*n})`],[.12,'rgba(255,255,255,.10)'],[.28,'rgba(255,255,255,.34)'],[.46,'rgba(255,255,255,0)'],[.78,`rgba(0,0,0,${.34*n})`],[1,`rgba(0,0,0,${.2*n})`]].forEach(([q,c])=>l.addColorStop(q,c));g.fillStyle=l;g.fillRect(xc-R-60,-80,R*2+120,420)}
  g.beginPath();const y0=o.y0??-60,y1=o.y1??250;let i=0;for(let y=y0;y<y1;y+=p,i++){const w=o.wf?o.wf(y):R;if(w<3)continue;const e=w*(o.ry??.17),a=vetro?.5+caso(i)*.3:.86+caso(i)*.42+(i%2?.16:0),b=vetro?.28+caso(i+50)*.18:.34+caso(i+50)*.22;
    g.moveTo(xc+dir*w,y);for(let q=0;q<=5;q++){const u=a*q/5;g.lineTo(xc+dir*Math.cos(u)*w,y+Math.sin(u)*e)}
    if(i%2==0){g.moveTo(xc-dir*w,y);for(let q=0;q<=3;q++){const u=b*q/3;g.lineTo(xc-dir*Math.cos(u)*w,y+Math.sin(u)*e)}}}
  g.globalAlpha=vetro?.34*Math.max(.7,k):.72;g.strokeStyle=vetro?ON:INK;g.lineWidth=vetro?.8:.95;g.lineCap='round';g.stroke();g.globalAlpha=1;
  if(vetro){g.globalAlpha=.5;g.beginPath();const w=o.wf||(()=>R);let f=1;for(let y=o.l0??y0;y<(o.l1??y1);y+=4){const X=xc-dir*w(y)*.8;f?g.moveTo(X,y):g.lineTo(X,y);f=0}g.lineWidth=2.2;g.strokeStyle=ON;g.globalAlpha=.3;g.stroke();g.globalAlpha=1}
  g.restore()};
// tratteggio corto e obliquo per beccucci e pezzi piccoli: x0,y0 → x1,y1 è la linea d'ombra, l la lunghezza
const tratti=(path,x0,y0,x1,y1,l=7,n=9)=>{g.save();path();g.clip();g.beginPath();for(let i=0;i<=n;i++){const q=i/n,x=mix(x0,x1,q),y=mix(y0,y1,q),m=l*(.6+caso(i)*.6);g.moveTo(x,y);g.lineTo(x+m*.35,y-m)}g.globalAlpha=.7;g.strokeStyle=INK;g.lineWidth=.95;g.lineCap='round';g.stroke();g.globalAlpha=1;g.restore()};
// nastro di spessore variabile lungo una curva di Bézier (più tratti in fila)
const curva=(P,n=14)=>{const o=[];for(let s=0;s+3<P.length;s+=3)for(let i=s?1:0;i<=n;i++){const t=i/n,u=1-t,[a,b,c,d]=[P[s],P[s+1],P[s+2],P[s+3]];o.push([0,1].map(k=>u*u*u*a[k]+3*u*u*t*b[k]+3*u*t*t*c[k]+t*t*t*d[k]))}return o};
const nastro=(P,wf)=>{const c=curva(P),N=c.length-1,L=[],Q=[];c.forEach(([x,y],i)=>{const a=c[Math.max(0,i-1)],b=c[Math.min(N,i+1)],dx=b[0]-a[0],dy=b[1]-a[1],m=Math.hypot(dx,dy)||1,w=wf(i/N)/2;L.push([x-dy/m*w,y+dx/m*w]);Q.unshift([x+dy/m*w,y-dx/m*w])});poly(L.concat(Q),1)};
const lucido=(x1,y1,x2,y2,c)=>{g.globalAlpha=.55;line([[x1,y1],[x2,y2]],c,2.4);g.globalAlpha=1};
// liquido dentro un contenitore: resta orizzontale anche quando l'oggetto si inclina
function cont(path,x,y,h,k){g.save();path();g.clip();if(ROT){g.translate(x,y);g.rotate(-ROT);g.fillStyle=k[0];g.fillRect(-300,0,600,300)}else{g.fillStyle=k[0];g.fillRect(x-200,y,400,300);ell(x,y,h,h*.16,k[1]);g.beginPath();g.ellipse(x-h*.08,y+h*.01,h*.62,h*.085,0,.5,3.6);g.strokeStyle='rgba(255,255,255,.55)';g.lineWidth=1.1;g.lineCap='round';g.stroke();g.beginPath();for(let i=0;i<9;i++){const Y=y+h*.2+7+i*9,q=h*(.5+caso(i)*.3);g.moveTo(x+q,Y);g.lineTo(x+h*1.05,Y-2)}g.strokeStyle='rgba(0,0,0,.30)';g.lineWidth=1;g.stroke()}g.restore()}

// ---------- coni: V60, Origami, Switch, Gina, Chemex, AFA ----------
let KIND='v60',RY,BY,RX,BX,DT,JT,JB;
const FORME={v60:[74,128,43,12,148],origami:[74,128,46,14,148],switch:[70,112,41,11,148],gina:[56,104,40,8.5,150],chemex:[60,118,43,15,142],afa:[78,136,29,20,150]};
function forma(k){KIND=k;[RY,BY,RX,BX,DT]=FORME[k];JB=k=='afa'?212:k=='gina'?207:214;JT=k=='chemex'?152:k=='afa'?166:168}
const half=y=>KIND=='afa'?29+8*Math.sin(cl((y-78)/58)*Math.PI)-(y>118?(y-118)*.35:0):mix(BX,RX,cl((BY-y)/(BY-RY)));
const wav=(y,a,b,p0=0,p1=TAU,start=1,rev=0)=>{if(start)g.beginPath();const n=80;for(let i=0;i<=n;i++){const q=mix(p0,p1,i/n),r=1+.055*Math.cos(q*18);const X=CX+Math.cos(q)*a*r,Y=y+Math.sin(q)*b*(1+.22*Math.cos(q*18));i||!start?g.lineTo(X,Y):g.moveTo(X,Y)}};
const rim=(y,a,b,f,s,w)=>{if(KIND=='origami')wav(y,a,b);else{g.beginPath();g.ellipse(CX,y,a,b,0,0,TAU)}if(f)fl(f);if(s)st(s,w)};
const V=()=>{if(KIND=='afa'){g.beginPath();g.moveTo(CX-29,78);g.bezierCurveTo(CX-42,92,CX-40,116,CX-22,132);g.lineTo(CX-21,138);g.quadraticCurveTo(CX,143,CX+21,138);g.lineTo(CX+22,132);g.bezierCurveTo(CX+40,116,CX+42,92,CX+29,78);g.ellipse(CX,78,29,5.5,0,0,Math.PI);g.closePath();return}
  g.beginPath();g.moveTo(CX-RX,RY);g.lineTo(CX-BX,BY);g.ellipse(CX,BY,BX,3,0,Math.PI,0,true);g.lineTo(CX+RX,RY);g.ellipse(CX,RY,RX,8,0,0,Math.PI);g.closePath()};
// orlo della carta: due punte dove il cono è piegato, il davanti che scende, il dietro mosso
const carta=()=>{const u=RY-7,A=[CX-RX-5,u-5],B=[CX+RX+6,u-9];return{A,B,u}};
const cartaDavanti=()=>{const{A,B,u}=carta();if(KIND=='chemex'){g.moveTo(...A);g.lineTo(CX-RX*.5,u+7);g.quadraticCurveTo(CX-4,u+15,CX+RX*.42,u+9);g.lineTo(...B)}else{g.moveTo(...A);g.bezierCurveTo(CX-RX*.72,u+5,CX-RX*.42,u+6,CX-RX*.12,u+9);g.bezierCurveTo(CX+RX*.24,u+13,CX+RX*.6,u+5,...B)}};
const cartaDietro=()=>{const{A,B,u}=carta();if(KIND=='chemex'){g.lineTo(CX+RX*.55,u-9);g.lineTo(CX+RX*.1,u-15);g.lineTo(CX-RX*.4,u-7);g.lineTo(...A)}else{g.bezierCurveTo(CX+RX*.66,u-8,CX+RX*.4,u-7,CX+RX*.1,u-10);g.bezierCurveTo(CX-RX*.24,u-12,CX-RX*.6,u-5,...A)}};
const cartaInterno=()=>{if(KIND=='origami'){wav(RY-8,RX+4,8.5);fl(CARTA2);st(BG=='#000000'?CARTA:OFF,1.4);return}
  g.beginPath();cartaDavanti();cartaDietro();g.closePath();fl(CARTA2);
  g.save();g.clip();g.beginPath();const u=RY-7;for(let i=0;i<15;i++){const x=CX-RX+i*RX*2/14;g.moveTo(x,u-13);g.lineTo(CX+(x-CX)*.9,u-4+caso(i)*7)}g.globalAlpha=.4;g.strokeStyle=INK;g.lineWidth=.8;g.stroke();g.restore();g.globalAlpha=1;
  g.beginPath();g.moveTo(...carta().B);cartaDietro();st(BG=='#000000'?CARTA:ON,1.8)};
const collar=()=>{if(KIND=='afa'){g.beginPath();g.ellipse(CX,78,29,5.5,0,0,Math.PI);st(ON,3);return}
  const u=RY-(KIND=='chemex'?6:8);
  if(KIND=='origami'){wav(u,RX+4,8.5,Math.PI,0);wav(RY,RX-1,8,0,Math.PI,0);g.closePath();fl(CARTA);g.beginPath();for(let i=1;i<18;i++){const q=Math.PI*(1-i/18),x=Math.cos(q),y=Math.sin(q);g.moveTo(CX+x*(RX+4),u+y*8.5+1);g.lineTo(CX+x*(RX-1),RY+y*8)}g.globalAlpha=.55;g.strokeStyle=INK;g.lineWidth=.9;g.stroke();g.globalAlpha=1;wav(u,RX+4,8.5,Math.PI,0);st(BG=='#000000'?CARTA:ON,1.6);return}
  const{A,B}=carta(),p=()=>{g.beginPath();cartaDavanti();g.lineTo(CX+RX-1,RY);g.ellipse(CX,RY,RX-1,8,0,0,Math.PI);g.closePath()};p();fl(CARTA);
  g.save();p();g.clip();g.beginPath();for(let i=0;i<9;i++){const q=.12+i*.1;g.moveTo(CX+Math.cos(q)*(RX+5),u-3+Math.sin(q)*9);g.lineTo(CX+Math.cos(q)*(RX-2),RY+1+Math.sin(q)*8)}
  g.globalAlpha=.5;g.strokeStyle=INK;g.lineWidth=.9;g.stroke();
  // cucitura del filtro, sulla destra
  g.globalAlpha=.75;g.beginPath();g.moveTo(B[0]-9,B[1]+4);g.lineTo(CX+RX-10,RY+9);g.stroke();g.globalAlpha=1;g.restore();
  g.beginPath();cartaDavanti();st(BG=='#000000'?INK:ON,1.5);g.beginPath();g.moveTo(...A);g.lineTo(CX-RX+1,RY);g.moveTo(...B);g.lineTo(CX+RX-1,RY);st(BG=='#000000'?CARTA:ON,1.6)};
const lip=c=>{if(KIND=='afa')return;if(KIND=='origami')wav(RY,RX,8,0,Math.PI);else{g.beginPath();g.ellipse(CX,RY,RX,8,0,0,Math.PI)}st(c,3)};
const plate=(y,r,c)=>{g.beginPath();g.ellipse(CX,y,r,6.5,0,Math.PI,0);g.lineTo(CX+r,y+3.5);g.ellipse(CX,y+3.5,r,6.5,0,0,Math.PI);g.closePath();fl(CORPO);g.beginPath();for(let i=0;i<10;i++){const q=.25+i*.1;g.moveTo(CX+Math.cos(q)*r*.98,y+Math.sin(q)*6);g.lineTo(CX+Math.cos(q)*r*(.7+caso(i)*.1),y+Math.sin(q)*4-1)}g.globalAlpha=.5;g.strokeStyle=BG=='#000000'?ON:INK;g.lineWidth=.9;g.stroke();g.globalAlpha=1;g.beginPath();g.ellipse(CX,y,r,6.5,0,Math.PI,0);g.lineTo(CX+r,y+3.5);g.ellipse(CX,y+3.5,r,6.5,0,0,Math.PI);g.closePath();st(c,3);g.beginPath();g.ellipse(CX,y,r,6.5,0,.12,Math.PI-.12);st(c,1.6)};
// sw: valvola, 1 aperta 0 chiusa; lid: coperchio AFA (0 = al suo posto, null = assente)
function cone({c=ON,paper=1,bed=0,dome=0,liq=0,py=0,sw=1,swc,lid=null}){
  const K=KIND;
  if(K=='v60')tube(()=>{g.beginPath();g.moveTo(CX+RX-8,RY+13);g.bezierCurveTo(CX+RX+24,RY+4,CX+RX+20,RY+(BY-RY)*.72,CX+RX*.5,RY+(BY-RY)*.8)},c,9.5);
  if(K=='afa')tube(()=>{g.beginPath();g.moveTo(CX+34,88);g.bezierCurveTo(CX+66,78,CX+62,124,CX+30,122)},c,10);
  if(K=='v60'||K=='origami')plate(134,K=='v60'?35:39,c);
  if(K=='switch'){ // base di silicone nera a clessidra, flangia larga, linguetta d'acciaio
    const y=mix(116,130,sw);poly([[CX+22,124],[CX+44,y-2.5],[CX+47,y+1],[CX+44,y+3.5],[CX+22,130]],1);fl(swc||ALU);st(swc||c,2.4);
    const b=()=>{g.beginPath();g.moveTo(CX-17,106);g.quadraticCurveTo(CX-11,120,CX-17,126);g.quadraticCurveTo(CX-22,131,CX-37,132);g.lineTo(CX-37,136);g.ellipse(CX,136,37,6,0,Math.PI,0,true);g.lineTo(CX+37,132);g.quadraticCurveTo(CX+22,131,CX+17,126);g.quadraticCurveTo(CX+11,120,CX+17,106);g.closePath()};
    g.beginPath();g.moveTo(CX-15,138);g.lineTo(CX-14,147);g.quadraticCurveTo(CX,151,CX+14,147);g.lineTo(CX+15,138);g.closePath();fl(NERO);st(c,2.4);
    b();fl(NERO);g.save();b();g.clip();g.beginPath();for(let i=0;i<9;i++){const y=109+i*2.9;g.moveTo(CX-15+(i>5?-(i-5)*4:0),y);g.lineTo(CX-7-caso(i)*3+(i>5?-(i-5)*3:0),y+1.5)}g.strokeStyle='rgba(255,255,255,.6)';g.lineWidth=1;g.stroke();g.beginPath();g.ellipse(CX,131,34,5.5,0,.2,Math.PI-.2);g.strokeStyle='rgba(255,255,255,.38)';g.stroke();g.restore();b();st(c,2.8)}
  if(K=='gina'){poly([[CX-4,126],[CX-3,133],[CX+3,133],[CX+4,126]],1);fl(CORPO);st(c,2.4);g.beginPath();g.roundRect(CX-10.5,104,21,23,3);fl(CORPO);st(c,3);ell(CX,116,6.6,6.6,CARTA2,c,2.4)}
  V();fl(CORPO);
  const inside=py>=-1, u=RY-(K=='chemex'?6:8);
  rim(RY,RX,K=='afa'?5.5:8,BUCO,c,3);
  if(paper&&K!='afa')at(0,py,()=>{
    if(!inside){poly([[CX-RX-4,u],[CX-7,BY-4],[CX+7,BY-4],[CX+RX+4,u]],1);fl(CARTA);if(BG!='#000000')st(ON,1.6)}
    cartaInterno();if(inside)collar();else{g.beginPath();cartaDavanti();g.lineTo(CX+7,BY-4);g.lineTo(CX-7,BY-4);g.closePath();if(K!='origami'){fl(CARTA);g.beginPath();cartaDavanti();st(BG=='#000000'?INK:ON,1.5);line([[CX+RX-3,u+1],[CX+3,BY-6]],INK,1);line([[CX+RX-9,u+4],[CX,BY-8]],INK,.8)}}});
  g.save();V();g.clip();if(!inside&&K!='afa'){g.globalAlpha=.78;g.fillStyle=CORPO;g.fillRect(0,RY-10,W,80);g.globalAlpha=1}
  const by=BY-bed*(K=='afa'?17:K=='switch'||K=='gina'?19:24), hy=h=>h*.19, top0=RY+(K=='afa'?9:13);
  if(liq>.01){const y=mix(by,top0,liq),h=half(y);g.fillStyle=H2O[0];g.fillRect(0,y,W,90);ell(CX,y,h,hy(h),H2O[1])}
  if(bed>.01){const h=half(by),k=dome>.02;g.beginPath();g.moveTo(CX-h,by);if(k)g.quadraticCurveTo(CX,by-dome*24,CX+h,by);else g.ellipse(CX,by,h,hy(h),0,Math.PI,0);g.lineTo(CX+h,BY+9);g.lineTo(CX-h,BY+9);g.closePath();fl(COF[0]);
    if(liq<=.01&&!k)ell(CX,by,h,hy(h),COF[1]);else{g.beginPath();g.moveTo(CX-h,by);if(k)g.quadraticCurveTo(CX,by-dome*24,CX+h,by);else g.ellipse(CX,by,h,hy(h),0,Math.PI,0,true);g.strokeStyle=COF[1];g.lineWidth=2;g.stroke()}}
  if(K=='afa'){if(paper){g.globalAlpha=1;line([[CX-30,BY-1+py],[CX+30,BY-1+py]],CARTA,3.4)}}
  g.restore();
  if(K=='afa'){vol(V,CX-38,CX+38,.85,{wf:half,y0:84,y1:140,l0:88,l1:122});V();st(c,3);if(lid!==null)at(0,lid,()=>{g.beginPath();g.moveTo(CX-33,78);g.quadraticCurveTo(CX-26,60,CX-7,57);g.lineTo(CX+7,57);g.quadraticCurveTo(CX+26,60,CX+33,78);g.quadraticCurveTo(CX,87,CX-33,78);g.closePath();fl(CORPO);{const q=()=>{g.beginPath();g.moveTo(CX-33,78);g.quadraticCurveTo(CX-26,60,CX-7,57);g.lineTo(CX+7,57);g.quadraticCurveTo(CX+26,60,CX+33,78);g.quadraticCurveTo(CX,87,CX-33,78);g.closePath()};vol(q,CX-33,CX+33);q()}st(ON,3);ell(CX,51,6,6,CORPO,ON,3)});return}
  if(!(K=='chemex'))vol(V,CX-RX,CX+RX,.8,{wf:half,y0:RY+4,y1:BY,l0:RY+12,l1:BY-6});
  if(K=='v60'||K=='switch'){for(let i=0;i<9;i++){const a=-1.05+i*.27,X=q=>CX+Math.sin(cl(a+q*.62,-1.5,1.5))*half(mix(RY+12,BY-2,q));g.beginPath();for(let q=0;q<=8;q++){const v=q/8,y=mix(RY+11+Math.cos(a)*3,BY-2,v);q?g.lineTo(X(v),y):g.moveTo(X(v),y)}g.globalAlpha=.55;st(c,1.5);g.globalAlpha=1}}
  if(K=='origami'){g.save();V();g.clip();for(let i=0;i<=14;i++){const k=Math.sin((i/14-.5)*Math.PI);if(i%2){poly([[CX+k*RX,RY+4],[CX+Math.sin(((i+1)/14-.5)*Math.PI)*RX,RY+4],[CX+Math.sin(((i+1)/14-.5)*Math.PI)*BX,BY],[CX+k*BX,BY]],1);fl(BG=='#000000'?'rgba(0,0,0,.28)':'rgba(42,28,22,.10)')}line([[CX+k*RX,RY+7],[CX+k*BX,BY]],c,1.1)}g.restore()}
  line([[CX-RX,RY],[CX-BX,BY]],c,3);line([[CX+RX,RY],[CX+BX,BY]],c,3);lip(c);
  if(K=='chemex'){const q=()=>{g.beginPath();g.moveTo(CX-23,106);g.quadraticCurveTo(CX-13,122,CX-24,139);g.quadraticCurveTo(CX,146,CX+24,139);g.quadraticCurveTo(CX+13,122,CX+23,106);g.quadraticCurveTo(CX,112,CX-23,106);g.closePath()};q();fl(LEGNO);g.save();q();g.clip();g.beginPath();for(let i=0;i<13;i++){const x=(i-6)*3.7;g.moveTo(CX+x,107);g.bezierCurveTo(CX+x*.62+caso(i)*1.6,116,CX+x*.6,128,CX+x*1.05,144)}g.globalAlpha=.6;g.strokeStyle='#2B1C10';g.lineWidth=.9;g.stroke();g.globalAlpha=1;poly([[CX+12,104],[CX+26,104],[CX+26,146],[CX+12,146]],1);fl('rgba(0,0,0,.22)');g.restore();q();st(c,2.8);
    g.beginPath();g.ellipse(CX,121,15.5,3.6,0,0,Math.PI);st('#3A2517',3.4);
    for(const[dx,dy,m]of[[-13,34,-4],[14,30,8]]){g.beginPath();g.moveTo(CX+5,124);g.quadraticCurveTo(CX+5+m,138,CX+5+dx,124+dy);st('#5B3C24',2.6);ell(CX+5+dx,124+dy+3,3.1,3.8,LEGNO,c,1.8)}
    ell(CX+5,124,4.2,3.8,'#5B3C24',c,2)}
  else{g.beginPath();g.ellipse(CX,BY,BX,3,0,0,Math.PI);st(c,3)}
}
// ---------- caraffe ----------
const jug=()=>{g.beginPath();
  if(KIND=='chemex'){g.moveTo(CX-RX,RY);g.lineTo(CX-15,122);g.bezierCurveTo(CX-24,142,CX-54,164,CX-50,196);g.quadraticCurveTo(CX-48,213,CX-34,215);g.quadraticCurveTo(CX,222,CX+34,215);g.quadraticCurveTo(CX+48,213,CX+50,196);g.bezierCurveTo(CX+54,164,CX+24,142,CX+15,122);g.lineTo(CX+RX,RY);g.closePath();return}
  if(KIND=='afa'){g.moveTo(CX-23,146);g.bezierCurveTo(CX-54,160,CX-46,202,CX-24,212);g.quadraticCurveTo(CX,219,CX+24,212);g.bezierCurveTo(CX+46,202,CX+54,160,CX+23,146);g.closePath();return}
  if(KIND=='gina'){g.moveTo(CX-17,143);g.lineTo(CX-35,198);g.quadraticCurveTo(CX-37,206,CX-29,207);g.quadraticCurveTo(CX,212,CX+29,207);g.quadraticCurveTo(CX+37,206,CX+35,198);g.lineTo(CX+17,143);g.closePath();return}
  g.moveTo(CX-24,145);g.bezierCurveTo(CX-25,160,CX-45,184,CX-45,204);g.quadraticCurveTo(CX-45,212,CX-37,214);g.quadraticCurveTo(CX,223,CX+37,214);g.quadraticCurveTo(CX+45,212,CX+45,204);g.bezierCurveTo(CX+45,184,CX+25,160,CX+24,145);g.closePath()};
const jw=y=>KIND=='gina'?mix(17,35,cl((y-143)/55)):KIND=='chemex'?mix(26,50,Math.pow(cl((y-140)/45),.8)):KIND=='afa'?22+21*Math.sin(cl((y-142)/74)*Math.PI):y>203?45:mix(24.5,45,Math.pow(cl((y-145)/58),.92));
function carafe(l,{c=OFF,water=0,frame=1}={}){
  const k=water?H2O:COF;
  if(KIND=='gina'&&frame){ell(CX,210,48,7.5,CORPO,OFF,3);for(const s of[-1,1]){g.beginPath();g.moveTo(CX+s*11,109);g.lineTo(CX+s*26,109);g.quadraticCurveTo(CX+s*32,109,CX+s*33.5,116);g.lineTo(CX+s*48,207);st(OFF,3.6)}}
  if(KIND=='afa'){tube(()=>{g.beginPath();g.moveTo(CX+38,166);g.bezierCurveTo(CX+72,152,CX+70,206,CX+36,202)},c,10);
{const b=()=>{g.beginPath();g.moveTo(CX-38,200);g.bezierCurveTo(CX-58,196,CX-54,170,CX-70,161);g.lineTo(CX-60,155);g.bezierCurveTo(CX-46,162,CX-50,172,CX-38,176);g.closePath()};b();fl(CORPO);tratti(b,CX-68,164,CX-40,200,8,10);b();st(c,3)}}
  else if(KIND=='gina'){tube(()=>{g.beginPath();g.moveTo(CX+21,152);g.lineTo(CX+39,157);g.quadraticCurveTo(CX+44,159,CX+43,164);g.lineTo(CX+34,190)},c,8,BG)}
  else if(KIND!='chemex'){tube(()=>{g.beginPath();g.moveTo(CX+30,159);g.lineTo(CX+50,158);g.quadraticCurveTo(CX+62,158,CX+61,170);g.lineTo(CX+58,193);g.quadraticCurveTo(CX+56,202,CX+44,202)},c,9.4,BG)}
  jug();fl(VETRO);if(l>.01){const y=mix(JB,JT,l);cont(jug,CX,y,jw(y),k)}
  if(!ROT)vol(jug,CX-45,CX+45,c==OFF?.7:.85,{wf:jw,y0:KIND=='chemex'?146:150,y1:212,l0:KIND=='chemex'?158:158,l1:200});
  jug();st(c,3);
  if(KIND=='chemex')return;
  ell(CX,KIND=='gina'?143:146,KIND=='afa'?23:KIND=='gina'?17:24,KIND=='gina'?3.6:4.5,BUCO,c,2.6);
  if(KIND!='afa'&&KIND!='gina')for(const y of[178,189,200])line([[CX-5,y],[CX+6,y]],c,1.8);
}
const TIP=()=>KIND=='afa'?[CX-65,157]:KIND=='chemex'?[CX-RX,RY]:KIND=='gina'?[CX-17,143]:[CX-24,145];
function scale(v,c=OFF,x=CX){const w=59;
  poly([[x-w+11,212],[x+w-11,212],[x+w,225],[x-w,225]],1);fl(NERO);g.beginPath();for(const q of[.95,.8,.65])g.ellipse(x,219,(w-9)*q,5.2*q,0,0,Math.PI);g.strokeStyle='rgba(255,255,255,.28)';g.lineWidth=.8;g.stroke();poly([[x-w+11,212],[x+w-11,212],[x+w,225],[x-w,225]],1);st(c,2.6);
  g.beginPath();g.roundRect(x-w,225,w*2,23,4);fl(NERO);st(c,2.6);g.beginPath();g.roundRect(x-31,227.5,62,18,3);fl('#1B1A19');st(OFF,1.2);if(v!==null)txt(Math.round(v)+' g',x,242.5,17,'#FFFFFF')}
// ---------- bollitore: la punta sta in x,y ----------
function kettle(x,y,on,end,front){
  if(on>.02){g.beginPath();g.moveTo(x,y+3);g.lineTo(x,end);g.strokeStyle=FILO;g.lineWidth=4*on;g.lineCap='round';g.stroke();front?.();ell(x,end,6*on,1.6*on,null,ON,1.4)}
  const s=KZ<1?KZ:x>112?.76:.86;g.save();g.translate(x,y);g.scale(s,s);g.rotate(-.13);bollitore();g.restore();
}
// il bollitore, dritto: la punta del becco sta nell'origine
function bollitore(){
  // manico nero ondulato, con l'attacco di filo d'acciaio
  tube(()=>{g.beginPath();g.moveTo(106,17);g.quadraticCurveTo(103,4,113,0)},ON,6,ALU);
  const m=()=>nastro([[110,1],[120,-9],[131,-6],[136,8],[140,18],[145,24],[150,38]],v=>10.5+Math.sin(v*17)*1.3);m();fl(NERO);g.save();m();g.clip();g.beginPath();for(let i=0;i<9;i++){const q=i/8;g.moveTo(113+q*27,-3+q*q*30);g.lineTo(118+q*27,-6+q*q*30)}g.strokeStyle='rgba(255,255,255,.5)';g.lineWidth=1;g.stroke();g.restore();m();st(ON,2.8);
  // becco a collo di cigno
  const c=()=>nastro([[-1,1],[14,-3],[20,10],[25,24],[30,38],[42,44],[66,47]],v=>5+v*4.5);c();fl(ALU);g.save();c();g.clip();const pc=curva([[0,3.4],[14,0],[18,13],[22,26],[28,41],[42,47],[66,50.5]]);g.beginPath();pc.forEach(([X,Y],i)=>i?g.lineTo(X,Y):g.moveTo(X,Y));g.strokeStyle=INK;g.globalAlpha=.6;g.lineWidth=1.6;g.stroke();g.globalAlpha=1;g.restore();c();st(ON,2.8);
  // corpo: quattro gradini che si stringono
  const X=88,yy=[-1,13,26.5,39.5,53],hw=[17.5,21.5,25.2,28.6,31.5],kb=()=>{g.beginPath();g.moveTo(X-16.5,yy[0]);for(let i=0;i<4;i++)g.bezierCurveTo(X-hw[i]-3.6,yy[i]+4,X-hw[i+1]-1.6,yy[i+1]-5,X-hw[i+1]+.6,yy[i+1]);g.quadraticCurveTo(X,yy[4]+9,X+hw[4]-.6,yy[4]);for(let i=3;i>=0;i--)g.bezierCurveTo(X+hw[i+1]+1.6,yy[i+1]-5,X+hw[i]+3.6,yy[i]+4,X+(i?hw[i]-.6:16.5),yy[i]);g.closePath()};
  kb();fl(ALU);vol(kb,X-31,X+31,1,{wf:v=>mix(19,32.5,cl(v/53)),y0:-4,y1:58,passo:2.9});
  g.save();kb();g.clip();for(let i=1;i<4;i++){g.beginPath();g.ellipse(X,yy[i],hw[i]+1,hw[i]*.17,0,0,Math.PI);g.globalAlpha=.8;st(INK,1.8);g.globalAlpha=1}g.restore();kb();st(ON,2.8);
  g.beginPath();g.ellipse(X,53.5,32.5,6.2,0,.02,Math.PI-.02);st(ON,3.4);
  // coperchio e pomello
  const cp=()=>{g.beginPath();g.moveTo(X-18.5,-1);g.quadraticCurveTo(X-18.5,-6,X-12,-7);g.quadraticCurveTo(X,-10,X+12,-7);g.quadraticCurveTo(X+18.5,-6,X+18.5,-1);g.quadraticCurveTo(X,4.5,X-18.5,-1);g.closePath()};cp();fl(ALU);vol(cp,X-18,X+18,1,{y0:-14,y1:6,passo:2.6});cp();st(ON,2.6);
  poly([[X-3,-8],[X-3,-12],[X+3,-12],[X+3,-8]],1);fl(ALU);st(ON,1.8);g.beginPath();g.moveTo(X-8.5,-20);g.quadraticCurveTo(X-7,-11.5,X,-11.5);g.quadraticCurveTo(X+7,-11.5,X+8.5,-20);g.ellipse(X,-20,8.5,2,0,0,Math.PI,true);g.closePath();fl(NERO);st(ON,2.4);
}
// brocca d'acqua fredda: versa da x,y
function brocca(x,y,on,end,front){
  if(on>.02){g.beginPath();g.moveTo(x,y+2);g.lineTo(x,end);g.strokeStyle=FILO;g.lineWidth=4*on;g.lineCap='round';g.stroke();front?.();ell(x,end,6*on,1.6*on,null,ON,1.4)}
  const p=()=>poly([[0,0],[40,2],[37,62],[4,62]],1);g.save();g.translate(x,y);g.rotate(-1.15);tube(()=>{g.beginPath();g.moveTo(40,12);g.bezierCurveTo(62,10,60,52,38,50)},ON,8.5,BG);p();fl(VETRO);const o=ROT;ROT=-1.15;cont(p,12,18,20,H2O);ROT=o;p();st(ON,3);g.restore()}
const front=()=>{collar();lip(ON)};
function drops(t,rate,l,water,x=CX,top=DT,bot=JB,tp=JT){const end=mix(bot-2,tp,l);for(let i=0;i<2;i++){const k=(t*rate+i*.5)%1;ell(x,top+(end-top)*k*k,2,3,water?H2O[1]:COF[1])}}
// ---------- vista dall'alto ----------
const TX=196,TY=164,TR=37;
const spir=k=>{const r=(k<.7?k/.7:(1-k)/.3)*.74,a=(k<.7?k/.7*3:3+(k-.7)/.3*1.5)*TAU;return[Math.cos(a)*r,Math.sin(a)*r]};
function alto({sp=null,ctr=0,bub=0,turn=null,t=0,cap=L('dall’alto','from above')}){
  g.beginPath();for(let i=0;i<=72;i++){const a=i/72*TAU,q=TR+3+Math.sin(a*3+.6)*1.3+Math.sin(a*7)*.8;g[i?'lineTo':'moveTo'](TX+Math.cos(a)*q,TY+Math.sin(a)*q)}g.closePath();fl(CARTA);if(BG!='#000000')st(ON,1.6);g.beginPath();for(let i=0;i<40;i++){const a=i/40*TAU+caso(i)*.06;g.moveTo(TX+Math.cos(a)*(TR-1),TY+Math.sin(a)*(TR-1));g.lineTo(TX+Math.cos(a)*(TR+2.4),TY+Math.sin(a)*(TR+2.4))}g.globalAlpha=.5;g.strokeStyle=INK;g.lineWidth=.8;g.stroke();g.globalAlpha=1;ell(TX,TY,TR-2,TR-2,COF[0],INK,1.4);g.beginPath();for(let i=0;i<60;i++){const a=i*2.4,q=Math.sqrt(caso(i))*(TR-5);g.moveTo(TX+Math.cos(a)*q,TY+Math.sin(a)*q);g.lineTo(TX+Math.cos(a)*q+1.2,TY+Math.sin(a)*q+.4)}g.strokeStyle='rgba(0,0,0,.38)';g.lineWidth=1.3;g.lineCap='round';g.stroke();g.save();g.beginPath();g.arc(TX,TY,TR-2,0,TAU);g.clip();
  if(bub)for(let i=0;i<7;i++){const k=(t*.3+i*.371)%1,a=i*2.4,r=Math.sqrt((i+.4)/7)*TR*.74;g.globalAlpha=k<.8?1:(1-k)*5;ell(TX+Math.cos(a)*r,TY+Math.sin(a)*r,1.5+k*5.5,1.5+k*5.5,null,'#EFECE6',2);g.globalAlpha=1}
  if(sp!==null&&ctr){ell(TX,TY,8+sp*18,8+sp*18,H2O[0]);ell(TX,TY,5.5,5.5,'#FFFFFF','#1B1210',2)}
  else if(sp!==null){g.beginPath();g.moveTo(TX,TY);for(let k=0;k<=Math.min(sp,.7);k+=.004){const[x,y]=spir(k);g.lineTo(TX+x*TR,TY+y*TR)}st(H2O[0],5);const[x,y]=spir(sp);ell(TX+x*TR,TY+y*TR,5.5,5.5,'#FFFFFF','#1B1210',2)}
  if(turn!==null)for(let i=0;i<2;i++){const a=turn+i*Math.PI,r=TR*.56,e=a+1.95;g.beginPath();g.arc(TX,TY,r,a,a+1.8);st('#FFFFFF',5);arrow(TX+Math.cos(e)*r,TY+Math.sin(e)*r,e+Math.PI/2,8,'#FFFFFF')}
  g.restore();txt(cap,TX,TY+TR+17,11.5,TESTO);
}
// ---------- piccoli oggetti ----------
function dose(t,x,end,y=34){ // bicchierino che versa il macinato, da 0,4 a 2,8 s
  if(t>.4&&t<2.8)for(let i=0;i<12;i++){const k=(t*1.3+i*.137)%1;ell(x+10-k*10+Math.sin(i*7)*4,y+8+k*k*(end-y-8),1.7,1.7,COF[1])}
  if(t<3.4){const o=ph(t,2.8,3.4);g.save();g.globalAlpha=1-o;g.translate(x+32+o*20,y);g.rotate(-1);poly([[-14,-14],[-11,18],[13,18],[16,-14]],1);fl(ALU);{const q=()=>poly([[-14,-14],[-11,18],[13,18],[16,-14]],1);vol(q,-14,16,1,{passo:2.8});q()}st(ON,3);ell(1,-14,15,4.5,COF[0],ON,2.6);g.restore()}}
function flame(x,on,t,y=236){ // fornello
  if(on>.03)for(let i=-3;i<=3;i++){const h=(9+2*Math.sin(t*9+i*2))*on*(1-Math.abs(i)*.07);g.beginPath();g.moveTo(x+i*9-3.4,y-2);g.quadraticCurveTo(x+i*9-3.4,y-2-h*.6,x+i*9,y-2-h);g.quadraticCurveTo(x+i*9+3.4,y-2-h*.6,x+i*9+3.4,y-2);fl(FUOCO)}
  line([[x-40,y+1],[x+40,y+1]],OFF,5)}
function steam(x,y,t,k=1){if(k<.03)return;for(let i=0;i<3;i++){const p=(t*.45+i/3)%1,X=x+(i-1)*9,Y=y-p*30;g.globalAlpha=Math.sin(p*Math.PI)*.9*k;g.beginPath();g.moveTo(X,Y);g.bezierCurveTo(X+5,Y-5,X-5,Y-10,X,Y-15);st(TESTO,2.6)}g.globalAlpha=1}
function spoon(x,y,a,c=ON){g.save();g.translate(x,y);g.rotate(a);line([[0,-4],[0,-72]],c,4);ell(0,4,7,10,ALU,c,3);g.beginPath();g.ellipse(1.5,5,4,7,0,-1.2,1.4);g.strokeStyle=INK;g.lineWidth=1;g.stroke();g.restore()}
function cup(x,l,y=236,k=COF,r=22){const p=()=>{g.beginPath();g.moveTo(x-r,y-25);g.quadraticCurveTo(x-r+1,y,x-r*.45,y);g.lineTo(x+r*.45,y);g.quadraticCurveTo(x+r-1,y,x+r,y-25);g.closePath()};
  tube(()=>{g.beginPath();g.moveTo(x+r-2,y-20);g.quadraticCurveTo(x+r+13,y-20,x+r-5,y-7)},ON,7.5,BG);p();fl(VETRO);if(l>.02){const q=y-3-l*17;cont(p,x,q,r-1,k)}vol(p,x-r,x+r,.85,{y0:y-20,y1:y});p();st(ON,3);ell(x,y-25,r,4,l>.8?k[1]:BUCO,ON,2.6)}
// inclina un oggetto attorno al suo beccuccio e versa. f disegna l'oggetto con livello residuo r
function versa(t,{t0=0,t1=6,tip,a=1,to=[64,118],k=COF,f,cupL=1,noCup,y1=236}){
  const e=ph(t,t0,t0+1.1)-ph(t,t1-1,t1),q=cl((t-t0-1.1)/(t1-t0-2.4)),fl_=t>t0+1.1&&t<t1-1.2;
  if(!noCup)cup(to[0],q*cupL,y1,k);
  if(fl_){g.beginPath();g.moveTo(to[0],to[1]);g.lineTo(to[0]-(noCup?6:0),noCup?256:mix(y1-4,y1-20,q*cupL));g.strokeStyle=k[1];g.lineWidth=4;g.lineCap='round';g.stroke();if(!noCup){g.beginPath();g.ellipse(to[0],y1-25,22,4,0,0,Math.PI);st(ON,2.6)}}
  g.save();g.translate(mix(tip[0],to[0],e),mix(tip[1],to[1],e));g.rotate(-a*e);g.translate(-tip[0],-tip[1]);ROT=-a*e;f(1-q);ROT=0;g.restore()}

// ---------- moka (centro 120): otto facce, rese con le campiture ----------
const boil=()=>poly([[93,150],[80,203],[87,213],[153,213],[160,203],[147,150]],1), crown=()=>poly([[95,139],[79,82],[161,82],[145,139]],1);
const mokaW=y=>mix(27,40,cl((y-150)/53));
function facce(path,T,ya,B,yb){g.save();path();g.clip();const k=BG=='#000000'?1:.6;['rgba(255,255,255,.12)','rgba(255,255,255,.30)','rgba(255,255,255,.04)',`rgba(0,0,0,${.34*k})`].forEach((c,i)=>{poly([[T[i],ya],[T[i+1],ya],[B[i+1],yb],[B[i],yb]],1);fl(c)});
  // ogni faccia ha il suo tratteggio, sempre più fitto verso l'ombra
  g.beginPath();[[2,8,.55],[3,3.2,1],[0,6,.45]].forEach(([i,p,e])=>{for(let y=ya+3,n=0;y<yb;y+=p,n++){const v=(y-ya)/(yb-ya),a=mix(T[i],B[i],v),b=mix(T[i+1],B[i+1],v),x0=i==0?mix(T[0],B[0],v)+12:b,q=i==0?x0+8+caso(n)*9:b-(b-a)*(.55+caso(n+9)*.45)*e;g.moveTo(x0,y);g.lineTo(q,y+2.4)}});g.globalAlpha=.7;g.strokeStyle=INK;g.lineWidth=.95;g.lineCap='round';g.stroke();
  g.beginPath();for(let i=1;i<4;i++){g.moveTo(T[i],ya);g.lineTo(B[i],yb)}g.globalAlpha=.7;g.strokeStyle=INK;g.lineWidth=1.3;g.stroke();g.globalAlpha=1;g.restore()}
function mokaBase({w=0,c=ON,bed=0,fil=0,fy=0,k=H2O}){
  boil();fl(ALU);if(w>.01){const y=mix(211,176,w);cont(boil,120,y,mokaW(y),k)}
  facce(boil,[70,106,120,137,175],150,[70,97,119,145,175],213);
  if(fil)at(0,fy,()=>{const im=()=>poly([[100,148],[102,163],[115.5,172],[117,203],[123,203],[124.5,172],[138,163],[140,148]],1);im();fl(BUCO);if(bed>.01){const q=()=>poly([[100,146],[102,164],[138,164],[140,146]],1);cont(q,120,164-bed*15,19,COF)}im();st(c,2.4)});
  boil();st(c,3);ell(120,150,27,4.6,fil&&bed>.8&&fy==0?COF[1]:null,c,2.8);
  ell(97,181,5,5,CARTA2,c,2.4);ell(97,181,1.4,1.4,BUCO)}
function mokaTop({l=0,c=ON,lid=1,flow=0,t=0}){ // lid 1 = aperto
  poly([[156,86],[181,82],[190,90],[180,134],[172,134],[177,97],[158,101]],1);fl(NERO);g.beginPath();for(let i=0;i<7;i++){g.moveTo(179-i*.5,92+i*5.5);g.lineTo(184-i*1.1,90+i*5.5)}g.strokeStyle='rgba(255,255,255,.5)';g.lineWidth=1;g.stroke();poly([[156,86],[181,82],[190,90],[180,134],[172,134],[177,97],[158,101]],1);st(c,3);
  poly([[84,82],[61,82],[88,116]],1);fl(ALU);tratti(()=>poly([[84,82],[61,82],[88,116]],1),64,86,88,116,9,9);poly([[84,82],[61,82],[88,116]],1);st(c,3);crown();fl(ALU);
  if(l>.01){const y=mix(138,98,l);cont(crown,120,y,mix(25,36,l),COF)}
  facce(crown,[60,98,118,142,180],82,[60,106,119,134,180],139);
  poly([[116.5,138],[118,99],[122,99],[123.5,138]],1);fl(SCURO);st(c,2);
  if(flow)for(const s of[-1,1]){g.beginPath();g.moveTo(120+s*2,97);g.bezierCurveTo(120+s*8,92,120+s*9,101,120+s*8,mix(136,100,l));st(COF[1],3)}
  crown();st(c,3);
  if(lid){g.save();g.translate(159,80);g.rotate(1.9*lid);g.translate(-159,-80)}
  const cop=()=>poly([[79,81],[110,67],[130,67],[161,81]],1);cop();fl(ALU);vol(cop,79,161,1,{passo:2.6});g.beginPath();g.moveTo(112,67);g.lineTo(104,81);g.moveTo(128,67);g.lineTo(136,81);g.strokeStyle=INK;g.lineWidth=1.2;g.stroke();cop();st(c,3);
  poly([[116,67],[112.5,55],[127.5,55],[124,67]],1);fl(NERO);st(c,3);if(lid)g.restore();
  g.beginPath();g.roundRect(90,138,60,6,3);fl(ALU);st(c,2.6);g.beginPath();g.roundRect(91,144,58,6,3);fl(ALU);st(c,2.6)}
// ---------- french press (centro 116) ----------
const fpG=()=>{g.beginPath();g.moveTo(82,84);g.lineTo(82,206);g.quadraticCurveTo(116,216,150,206);g.lineTo(150,84);g.closePath()};
function fpress({w=0,bed=0,crust=0,c=ON,pl=null,k=H2O,susp=0}){
  {const m=()=>nastro([[150,109],[168,103],[186,108],[187,128],[188,160],[180,186],[152,187]],v=>11-Math.sin(v*Math.PI)*.5);m();fl(NERO);g.save();m();g.clip();const q=curva([[150,106.5],[168,100.5],[183,106],[184,128],[185,160],[176,183],[152,184]]);g.beginPath();q.forEach(([X,Y],i)=>i?g.lineTo(X,Y):g.moveTo(X,Y));g.strokeStyle='rgba(255,255,255,.45)';g.lineWidth=1.5;g.stroke();g.restore();m();st(c,2.8)}
  g.beginPath();g.moveTo(84,82);g.quadraticCurveTo(76,82,69,87);g.quadraticCurveTo(80,92,84,102);g.closePath();fl(VETRO);st(c,3);fpG();fl(VETRO);
  const y=mix(207,104,w);if(w>.01)cont(fpG,116,y,34,k);
  if(bed>.01&&!ROT)cont(fpG,116,209-bed*22,34,COF);
  if(crust>.01){const p=()=>{g.beginPath();g.ellipse(116,y,34,5.5,0,Math.PI,0);g.lineTo(150,y+11*crust);g.quadraticCurveTo(116,y+17*crust,82,y+11*crust);g.closePath()};p();fl(COF[0]);ell(116,y,33,5.2,COF[1])}
  if(susp>.01)for(let i=0;i<26;i++){const u=(i*.7549)%1,v=(i*.5698)%1;const Y=mix(y+8+v*(196-y),204,1-susp);g.globalAlpha=cl(susp*2);ell(88+u*56,Y,1.8,1.8,COF[1]);g.globalAlpha=1}
  if(pl!==null){line([[116,40+pl],[116,100+pl]],c,4);{const b=()=>{g.beginPath();g.ellipse(116,37+pl,8,8,0,0,TAU)};b();fl(NERO);g.beginPath();g.arc(116,37+pl,5,3.4,4.6);g.strokeStyle='rgba(255,255,255,.75)';g.lineWidth=1.8;g.stroke();g.beginPath();g.ellipse(116,38+pl,7.4,2.4,0,.2,Math.PI-.2);g.strokeStyle='rgba(255,255,255,.35)';g.lineWidth=1;g.stroke();b();st(c,2.8)}g.beginPath();g.ellipse(116,97+pl,30,4.6,0,0,TAU);fl(METALLO);st(c,2);g.beginPath();for(let q=0;q<=60;q++){const X=84.5+q*1.05,Y=102.5+pl+Math.sin(q*1.6)*2.6;q?g.lineTo(X,Y):g.moveTo(X,Y)}st(c,1.5);line([[88,107+pl],[144,107+pl]],c,2.6)}
  fpG();st(c,3);if(pl===null)ell(116,84,34,6,null,c,3);
  else{const q=()=>{g.beginPath();g.moveTo(80,80);g.bezierCurveTo(80,68,98,61,109,60);g.lineTo(109,56);g.lineTo(123,56);g.lineTo(123,60);g.bezierCurveTo(134,61,152,68,152,80);g.quadraticCurveTo(116,89,80,80);g.closePath()};q();fl(ALU);vol(q,80,152,1,{y0:56,y1:90,wf:y=>mix(8,37,cl((y-54)/20)),passo:2.9});q();st(c,2.8);
    const o=()=>{g.beginPath();g.moveTo(78,80);g.quadraticCurveTo(116,90,154,80);g.lineTo(154,86);g.quadraticCurveTo(116,96,78,86);g.closePath()};o();fl(ALU);vol(o,78,154,1,{y0:78,y1:98});o();st(c,2.4);line([[116,46+pl],[116,56]],c,4)}
  vol(fpG,82,150,.8,{y0:112,y1:206,l0:116,l1:200});
  // gabbia d'acciaio: fascia, montanti davanti, anello in basso, piedini
  const met=(p,x0,x1)=>{p();fl(ALU);vol(p,x0,x1,1,{passo:2.7});p();st(c,2.4)};
  for(const x of[82,150])line([[x,112],[x,206]],c,4);
  for(const x of[92,140])met(()=>{g.beginPath();g.moveTo(x-3.2,112);g.lineTo(x-3.2,205);g.lineTo(x-6,216);g.lineTo(x+6,216);g.lineTo(x+3.2,205);g.lineTo(x+3.2,112);g.closePath()},x-4,x+4);
  met(()=>{g.beginPath();g.moveTo(80,196);g.quadraticCurveTo(116,206,152,196);g.lineTo(152,201);g.quadraticCurveTo(116,211,80,201);g.closePath()},80,152);
  met(()=>{g.beginPath();g.moveTo(79,102);g.quadraticCurveTo(116,112,153,102);g.lineTo(153,111);g.quadraticCurveTo(116,121,79,111);g.closePath()},79,153);
  ell(149,107.5,1.5,1.5,INK)}
// ---------- aeropress (centro 120) ----------
const apG=()=>{g.beginPath();g.rect(98,84,44,86)};
function apress({w=0,bed=0,pl=null,k=H2O,cap=0,paper=0,pp=0,c=ON}){
  apG();fl(VETRO);const y=mix(168,92,w);if(w>.01)cont(apG,120,y,21,k);if(bed>.01)cont(apG,120,169-bed*13,21,COF);
  if(pl!==null){
    const s=()=>{g.beginPath();g.rect(103.5,30+pl,33,50)};s();fl(NERO);g.save();s();g.clip();for(let i=0;i<9;i++){g.fillStyle=i%2?'rgba(0,0,0,.28)':'rgba(255,255,255,.12)';g.fillRect(103.5+i*3.7,20+pl,1.9,70)}g.restore();vol(s,103,137,.85);s();st(c,2.4);
    poly([[106,79+pl],[134,79+pl],[136,84+pl],[141,88+pl],[141,95+pl],[99,95+pl],[99,88+pl],[104,84+pl]],1);fl(NERO);st(c,2.2);line([[101,91+pl],[139,91+pl]],METALLO,1.2);
    g.beginPath();g.roundRect(100,29+pl,40,5,2);fl(NERO);st(c,2);
    const q=()=>{g.beginPath();g.ellipse(120,25+pl,27,4.6,0,Math.PI,0);g.lineTo(147,27.5+pl);g.ellipse(120,27.5+pl,27,4.6,0,0,Math.PI);g.closePath()};q();fl(NERO);vol(q,93,147,.85);q();st(c,2.4)}
  vol(apG,98,142,.8,{y0:90,y1:168,l0:92,l1:164});apG();st(c,3);g.beginPath();g.roundRect(95,82,50,4.5,2);pl===null?0:fl(VETRO);st(c,2.4);if(pl===null)ell(120,84,22,3.4,BUCO,c,1.6);
  for(const[n,Y]of[[4,102],[3,120],[2,138],[1,156]]){const z=mix(168,92,w)<Y&&w>0?'#EFECE6':c;g.globalAlpha=.75;ell(120,Y,5.2,5.2,null,z,1.3);txt(n,120,Y+2.7,7.6,z);if(n>1)ell(120,Y+9,1,1,z);g.globalAlpha=1}
  const f=()=>{g.beginPath();g.ellipse(120,169,41,5,0,Math.PI,0);g.lineTo(161,172);g.ellipse(120,172,41,5,0,0,Math.PI);g.closePath()};f();fl(NERO);vol(f,79,161,.85);f();st(c,2.6);
  apG();g.save();g.beginPath();g.rect(96,160,48,9);g.clip();apG();st(c,3);g.restore();
  at(0,cap,()=>{const q=()=>{g.beginPath();g.moveTo(94,177);g.lineTo(96,188);g.quadraticCurveTo(120,192,144,188);g.lineTo(146,177);g.closePath()};q();fl(NERO);for(let i=0;i<13;i++)line([[97+i*3.85,180],[98+i*3.7,187.5]],METALLO,1.1);q();st(c,2.4);if(cap){ell(120,177,26,4.6,BUCO,c,2.2);for(let i=-2;i<3;i++)ell(120+i*7,177.5,1.5,.8,METALLO)}});
  if(paper)ell(120,176+cap+pp,21,3.4,CARTA,OFF,1)}
// il caffè esce da tanti fori
function pioggia(t,l){const end=mix(234,196,l);for(let i=0;i<9;i++){const k=(t*1.9+i*.379)%1;ell(103+((i*4.6)%35),191+(end-191)*k*k,1.7,2.5,i%3?COF[1]:'#C08A4E')}}
function mug(l,c=OFF,k=COF){const e=()=>{g.beginPath();g.moveTo(91,190);g.lineTo(93,226);g.quadraticCurveTo(94,240,107,240);g.lineTo(133,240);g.quadraticCurveTo(146,240,147,226);g.lineTo(149,190);g.closePath()},p=()=>{g.beginPath();g.moveTo(96,192);g.lineTo(98,224);g.quadraticCurveTo(99,234,110,234);g.lineTo(130,234);g.quadraticCurveTo(141,234,142,224);g.lineTo(144,192);g.closePath()};
  tube(()=>{g.beginPath();g.moveTo(147,200);g.bezierCurveTo(172,195,170,232,144,227)},c,8.5,VETRO);e();fl(VETRO);if(l>.01)cont(p,120,mix(233,198,l),23,k);vol(e,91,149,c==OFF?.6:.9);p();g.globalAlpha=.5;st(c,1.4);g.globalAlpha=1;e();st(c,3);ell(120,190,29,4.4,null,c,2.4)}
// ---------- cuccumella (perno 120,140): caldaia sotto, filtro lungo dentro, contenitore col beccuccio sopra ----------
const cuA=()=>{g.beginPath();g.moveTo(90,142);g.lineTo(90,205);g.quadraticCurveTo(90,211,97,212);g.quadraticCurveTo(120,216,143,212);g.quadraticCurveTo(150,211,150,205);g.lineTo(150,142);g.closePath()};
const cuB=()=>{g.beginPath();g.moveTo(90,138);g.lineTo(90,75);g.quadraticCurveTo(90,69,97,68);g.quadraticCurveTo(120,64,143,68);g.quadraticCurveTo(150,69,150,75);g.lineTo(150,138);g.closePath()};
const anello=(y,c)=>{const q=()=>{g.beginPath();g.roundRect(86.5,y,67,7,3.5)};q();fl(ALU);vol(q,86,154);q();st(c,2.6)};
const giro=(R,f)=>{g.save();g.translate(120,140);g.rotate(R);g.translate(-120,-140);f();g.restore()};
const manA=()=>{g.beginPath();g.moveTo(90,157);g.bezierCurveTo(74,150,68,156,69,170);g.quadraticCurveTo(69,184,75,193)}, manB=()=>{g.beginPath();g.moveTo(90,123);g.bezierCurveTo(74,130,68,124,69,110);g.quadraticCurveTo(69,96,75,87)};
// w = acqua nella caldaia, l = caffè nel contenitore, flip = 0..1, fy = filtro che scende, topY = contenitore che scende
function cucc({w=0,l=0,flip=0,bed=0,fil=0,fy=0,topY=null,c=ON}){
  const A=flip*Math.PI, fermo=flip==0||flip==1;
  const liq=(path,y,k)=>{g.save();g.translate(120,140);g.rotate(A);g.translate(-120,-140);path();g.clip();g.translate(120,140);g.rotate(-A);g.translate(-120,-140);g.fillStyle=k[0];g.fillRect(0,y,W,H);if(fermo)ell(120,y,29,4.6,k[1]);g.restore()};
  giro(A,()=>{tube(manA,c,9.5,NERO);cuA();fl(ALU)});
  if(w>.01)liq(cuA,flip>.5?mix(138,84,w):mix(211,168,w)-Math.sin(A)*6,H2O);
  giro(A,()=>{flip>.5?vol(cuA,150,90):vol(cuA,90,150)});
  if(topY!==null)at(0,topY,()=>{giro(A,()=>{tube(manB,c,9.5,NERO);cuB();fl(ALU)});if(l>.01)liq(cuB,mix(211,158,l),COF);giro(A,()=>{flip>.5?vol(cuB,150,90):vol(cuB,90,150);cuB();st(c,3)})});
  // filtro: scomparto del caffè in alto, sotto un tubo aperto
  if(fil)giro(A,()=>at(0,fy,()=>{const s=()=>{g.beginPath();g.roundRect(99,138,42,24,2)};line([[99,162],[99,200]],c,2.2);line([[141,162],[141,200]],c,2.2);
    s();fl(BUCO);if(bed>.01){g.save();s();g.clip();g.fillStyle=COF[0];g.fillRect(90,162-bed*21,60,30);g.restore()}s();st(c,2.4);
    g.setLineDash([1,5]);line([[103,162],[137,162]],BG,2);g.setLineDash([])}));
  giro(A,()=>{cuA();st(c,3);ell(143,157,2,2,BUCO,c,1.6);anello(140,c);if(topY!==null)at(0,topY,()=>anello(133,c));else if(!fil)ell(120,140,30,4.8,BUCO,c,2.6)})}
// ---------- ibrik (centro 104) ----------
const ibP=()=>{g.beginPath();g.moveTo(80,118);g.quadraticCurveTo(86,140,70,176);g.quadraticCurveTo(62,204,80,208);g.quadraticCurveTo(104,214,128,208);g.quadraticCurveTo(146,204,138,176);g.quadraticCurveTo(122,140,128,118);g.closePath()};
const ibW=y=>y<128?23:y<176?mix(20,35,(y-128)/48):36;
function ibrik({w=0,bed=0,foam=0,c=ON,k=H2O}){
  line([[128,134],[158,120]],c,7);line([[130,133],[156,121]],SCURO,2.6);{const m=()=>poly([[156,114],[204,92],[214,93],[215,101],[208,106],[160,128]],1);m();fl(LEGNO);g.save();m();g.clip();g.beginPath();for(let i=0;i<5;i++){g.moveTo(156,115+i*3.4);g.lineTo(216,89+i*3.4)}g.globalAlpha=.6;g.strokeStyle='#2B1C10';g.lineWidth=1;g.stroke();g.restore();m();st(c,3)}ibP();fl(ALU);
  const y=mix(207,142,w)-foam*24;if(w>.01)cont(ibP,104,y,ibW(y),k);if(bed>.01)cont(ibP,104,209-bed*10,33,COF);
  if(foam>.01&&!ROT){g.save();ibP();g.clip();for(let i=0;i<9;i++)ell(104+(i-4)*5.4,y+(i%2)*3,5,4,CARTA,COF[1],1.2);g.restore()}
  vol(ibP,68,140,1,{wf:y=>ibW(y)+1,y0:122,y1:208});if(!ROT){g.save();ibP();g.clip();g.globalAlpha=.5;for(const y of[180,196]){g.beginPath();g.ellipse(104,y-4,38,7,0,0,Math.PI);st(w>.5?'#EFECE6':c,1.4)}for(let i=-4;i<5;i++)poly([[104+i*8.4-4,186],[104+i*8.4,196],[104+i*8.4+4,186]],0),st(w>.5?'#EFECE6':c,1.1);g.globalAlpha=1;g.restore()}ibP();st(c,3);g.beginPath();g.moveTo(82,114);g.quadraticCurveTo(76,112,70,113);g.quadraticCurveTo(76,121,84,123);fl(ALU);st(c,2.8);ell(104,118,25,5.5,null,c,3)}
// ---------- jebena (centro 116) ----------
const jeP=()=>{g.beginPath();g.moveTo(106,62);g.lineTo(108,118);g.bezierCurveTo(80,128,68,152,72,176);g.bezierCurveTo(76,204,96,214,116,214);g.bezierCurveTo(136,214,156,204,160,176);g.bezierCurveTo(164,152,152,128,124,118);g.lineTo(126,62);g.closePath()};
const jeW=y=>y<124?9:43*Math.sqrt(Math.max(0,1-Math.pow((y-170)/48,2)));
function jebena({w=0,bed=0,foam=0,c=ON,k=H2O,plug=0,ring=0}){
  if(ring){ell(116,218,34,8,null,OFF,6)}
  tube(()=>{g.beginPath();g.moveTo(125,82);g.bezierCurveTo(168,74,176,120,154,142)},c,10);
{const b=()=>{g.beginPath();g.moveTo(76,152);g.quadraticCurveTo(66,132,54,122);g.lineTo(62,114);g.quadraticCurveTo(78,124,90,134);g.closePath()};b();fl(TERRA);tratti(b,56,125,78,152,8,9);b();st(c,3)}
  jeP();fl(TERRA);const y=foam?mix(146,70,foam):mix(212,146,w);if(w>.01)cont(jeP,116,y,jeW(y),k);if(foam>.05){g.save();jeP();g.clip();ell(116,y,9,4,CARTA);g.restore()}
  if(bed>.01&&!ROT)cont(jeP,116,213-bed*13,26,COF);
  vol(jeP,72,160,1,{wf:y=>y<120?10:jeW(y)+1,y0:64,y1:212});if(!ROT){g.save();jeP();g.clip();g.globalAlpha=.55;g.beginPath();g.ellipse(116,160,46,8,0,0,Math.PI);st(w>.5?'#EFECE6':c,1.4);g.beginPath();g.ellipse(116,172,46,8,0,0,Math.PI);st(w>.5?'#EFECE6':c,1.4);poly(Array.from({length:19},(_,i)=>{const x=71+i*5,u=(x-116)/46;return[x,(i%2?161:171)+8*Math.sqrt(Math.max(0,1-u*u))]}));st(w>.5?'#EFECE6':c,1.3);g.globalAlpha=1;g.restore()}jeP();st(c,3);g.beginPath();g.roundRect(104,108,24,6,3);fl(TERRA);st(c,2.4);g.beginPath();g.ellipse(116,62,11,3.5,0,0,TAU);fl(BUCO);st(c,2.8)}
// ---------- barattolo e bicchiere per il cold brew ----------
const vaP=()=>{g.beginPath();g.moveTo(94,92);g.lineTo(94,100);g.quadraticCurveTo(76,108,76,122);g.lineTo(76,204);g.quadraticCurveTo(76,214,90,214);g.lineTo(150,214);g.quadraticCurveTo(164,214,164,204);g.lineTo(164,122);g.quadraticCurveTo(164,108,146,100);g.lineTo(146,92);g.closePath()};
function vaso({w=0,bed=0,k=H2O,c=ON,lid=null,mixd=0,float=0}){vaP();fl(VETRO);const y=mix(212,116,w);if(w>.01)cont(vaP,120,y,43,k);
  if(bed>.01&&!ROT)cont(vaP,120,213-bed*28,43,COF);
  if(mixd>.01)for(let i=0;i<30;i++){g.globalAlpha=mixd;ell(82+((i*.7549)%1)*76,122+((i*.5698)%1)*66,2.1,2.1,COF[1]);g.globalAlpha=1}
  vol(vaP,76,164,.8,{y0:120,y1:208,l0:124,l1:200});vaP();st(c,3);ell(120,92,26,5,null,c,2.8);if(lid!==null)at(0,lid,()=>{g.beginPath();g.roundRect(91,80,58,15,3);fl(ALU);{const q=()=>{g.beginPath();g.roundRect(91,80,58,15,3)};vol(q,91,149);q();st(c,3)}for(let i=0;i<14;i++)line([[94.5+i*3.9,85],[94.5+i*3.9,92]],c,.9)})}

// I passaggi di ogni metodo. d = secondi di un giro, t = titolo, s = spiegazione, f(t) = disegno.
// Dosi e tempi: ricetta «per cominciare» di ciascun metodo nell'app.
const CONO=k=>{CX=86;forma(k)};
// ---- passaggi comuni ai metodi a versata ----
const P={
 piega:(k,s)=>({d:6.5,t:'Piega il filtro',s:s||'Ripiega il bordo cucito della carta, aprila a cono e appoggiala dentro.',f:t=>{CONO(k);
   if(t<3.1){const f=ph(t,.8,2.2),x=120,y=40;g.beginPath();g.moveTo(x-72,y+18);g.quadraticCurveTo(x,y-14,x+72,y+18);g.lineTo(x+12,y+170);g.quadraticCurveTo(x,y+174,x-10,y+170);g.closePath();fl(CARTA);st(BG=='#000000'?OFF:ON,2.6);g.save();g.beginPath();g.moveTo(x-72,y+18);g.quadraticCurveTo(x,y-14,x+72,y+18);g.lineTo(x+12,y+170);g.quadraticCurveTo(x,y+174,x-10,y+170);g.closePath();g.clip();g.beginPath();for(let i=0;i<26;i++){const a=-.46+i*.036,q=20+caso(i)*34,X=x+1+Math.sin(a)*400,Y=y+2;g.moveTo(mix(x+1,x-72+i*5.6,1),y+3+Math.abs(i-13)*1.1);g.lineTo(mix(x-72+i*5.6,x+1,q/190),y+6+q)}for(let i=0;i<14;i++){const Y=y+166-i*6;g.moveTo(x-10-i*2.6,Y);g.lineTo(x-10-i*2.6+6+caso(i)*7,Y-3)}g.globalAlpha=.38;g.strokeStyle=INK;g.lineWidth=1;g.stroke();g.restore();
    const a=[x+72,y+18],b=[x+12,y+170],w=mix(17,-17,f),n=[.93,.37];poly([a,[a[0]+n[0]*w,a[1]+n[1]*w],[b[0]+n[0]*w,b[1]+n[1]*w-(f>.5?6:0)],b],1);fl(H2O[0]);st(BG=='#000000'?CARTA:ON,1.8);
    // zigrinatura della cucitura
    g.beginPath();for(let i=1;i<27;i++){const v=i/27,X=mix(a[0],b[0],v),Y=mix(a[1],b[1],v);g.moveTo(X+n[0]*w*.12,Y+n[1]*w*.12);g.lineTo(X+n[0]*w*.85,Y+n[1]*w*.85)}g.globalAlpha=.75;g.strokeStyle=INK;g.lineWidth=1.1;g.stroke();g.globalAlpha=1;
    if(f<.98){const fr=()=>{g.beginPath();g.arc(x+58,y+90,34,-.2,-1.9,true)};fr();st(BG,9);arrow(x+58+Math.cos(-2.1)*34,y+90+Math.sin(-2.1)*34,-2.1-Math.PI/2,14,BG);fr();st(ON,4);arrow(x+58+Math.cos(-2.1)*34,y+90+Math.sin(-2.1)*34,-2.1-Math.PI/2,9,ON)}
   }else mid(()=>{carafe(0);cone({py:mix(-62,0,ph(t,3.3,5))})})}}),
 metti:(k,t0,s)=>({d:4.5,t:t0,s,f:t=>{CONO(k);mid(()=>{carafe(0);cone({py:mix(-58,0,ph(t,.5,2.6))})})}}),
 bagna:(k,s)=>({d:8,t:'Bagnalo con acqua calda',s:s||'La carta aderisce e perde il suo sapore. Poi butta l’acqua della caraffa.',f:t=>{CONO(k);
   if(t<4.2)midS(()=>{const q=cl((t-.4)/3),on=ph(t,.4,.6)-ph(t,3.3,3.5),l=ph(t,1,4.1)*.3,[x]=spir(q),liq=(ph(t,.6,1.6)-ph(t,3,4))*.35;carafe(l,{water:1});if(t>.9&&t<4)drops(t,2,l,1);cone({liq});kettle(CX+x*(RX-15),34,on,mix(BY-4,RY+13,liq),front)});
   else versa(t,{t0:4.3,t1:7.9,tip:TIP(),a:k=='afa'?.9:k=='chemex'?1.3:1.75,to:[60,k=='chemex'?132:120],k:H2O,noCup:1,f:r=>{carafe(.3*r,{c:ON,water:1,frame:0});if(k=='chemex')cone({})}})}}),
 dose:(k,gr,s)=>({d:6.5,t:`Metti ${gr} g di caffè`,s:s||'Scuoti piano per renderlo piatto. Poi porta la bilancia a zero.',f:t=>{CONO(k);mid(()=>{const b=ph(t,.5,2.8),sh=t>3&&t<4.3?Math.sin(t*20)*2:0;scale(t<5?gr*b:0,ON);carafe(0);dose(t,CX,RY+4,k=='chemex'||k=='gina'?18:34);at(sh,0,()=>cone({bed:b,dome:b*(1-ph(t,3,4.2))*.8,sw:SW}))})}}),
 // versate: da a fino a b grammi in n volte. st = livelli d'acqua prima di ogni versata (più quello finale), pk = picchi
 versa:(k,o)=>{const n=o.n||1,Q=n>1?2:5,Z=n>1?3.1:6.4;return{d:Z*n+.6,t:o.t,s:o.s,f:t=>{CONO(k);const i=Math.min(n-1,t/Z|0),u=t-i*Z,q=cl((u-.2)/Q),w=t<Z*n,on=w?ph(u,.1,.3)-ph(u,Q+.1,Q+.3):0,liq=w?mix(o.st[i],o.pk[i],ph(u,.2,Q+.2))-ph(u,Q+.1,Z)*(o.pk[i]-o.st[i+1]):o.st[n],l=mix(o.l[0],o.l[1],cl(t/(Z*n))),[x]=o.ctr?[0]:spir(q);
   scale(mix(o.a,o.b,w?(i+q)/n:1),ON);carafe(l);if(!o.shut&&t>1)drops(t,1.8,l);cone({bed:1,liq,sw:o.shut?0:1});alto({sp:w?q:null,ctr:o.ctr,cap:n>1?L(`versata ${i+1} di ${n}`,`pour ${i+1} of ${n}`):L('dall’alto','from above')});kettle(CX+x*(RX-15)*(k=='afa'?1.2:1),34,on,mix(BY-20,RY+13,liq),front)}}},
 ruota:(k,o)=>({d:4.5,t:o.t||'Fai ruotare tutto, piano',s:o.s||'Una mano sul manico, l’altra tiene fermo il cono. Tutto il caffè deve bagnarsi.',f:t=>{CONO(k);const e=ph(t,.2,.7)-ph(t,3.9,4.4),a=cl((t-.6)/3.4)*3*TAU;at(Math.cos(a)*7*e,Math.sin(a)*3*e,()=>{carafe(o.l||.07,{c:ON,frame:0});cone({bed:1,liq:o.q||.17,sw:o.shut?0:1})});alto({turn:a})}}),
 aspetta:(k,o)=>({d:7,t:o.t,s:o.s||'Il caffè si gonfia e fa bolle: esce il gas. Non versare ancora.',f:t=>{CONO(k);const u=ph(t,.3,4),l=(o.l??.07)+(o.shut?0:t*.008);carafe(l);if(!o.shut)drops(t,.5,l);cone({bed:1,dome:o.shut?0:u*(k=='afa'?.7:1.05),liq:o.shut?(o.q||.3):.14*(1-ph(t,0,2)),sw:o.shut?0:1});alto({bub:1,t})}}),
 scola:(k,o)=>({d:8,t:o.t||'Lascia scendere',s:o.s,f:t=>{CONO(k);mid(()=>{const q=ph(t,.2,5.6),l=mix(o.l[0],o.l[1],q),u=o.fermo?0:ph(t,6.3,7.5);carafe(l,{c:u>.02?ON:OFF,frame:k!='gina'||1});if(t<6.2)drops(t,mix(2,.6,q),l);at(0,-u*40,()=>cone({bed:1,liq:(o.q||.6)*(1-q)}))})}})
};
let SW=1;
const spegni=(t,a,b)=>1-ph(t,a,b);
// ---- moka: strumenti di scena ----
const occhio=(x,y,t)=>{const r=9+Math.sin(t*4)*1.5;ell(x,y,r,r,null,FUOCO,2.6)};

const METODI=[
{id:'v60',n:'V60',r:'15 g · 250 g d’acqua',p:[
 P.piega('v60'),P.bagna('v60'),P.dose('v60',15),
 P.versa('v60',{t:'Versa 50 g, a spirale',s:'Parti dal centro, allarga piano, torna al centro. In circa 15 secondi.',a:0,b:50,st:[.02,.18],pk:[.4],l:[0,.06]}),
 P.ruota('v60',{}),P.aspetta('v60',{t:'Aspetta 25 secondi'}),
 P.versa('v60',{t:'Versa altre 4 volte, 50 g',s:'Sempre a spirale, una versata ogni 15 secondi, fino a 250 g. Alla fine ruota piano.',a:50,b:250,n:4,st:[.05,.2,.2,.2,.3],pk:[.7,.72,.72,.72],l:[.12,.67]}),
 P.scola('v60',{s:'Poco più di un minuto. Quando quasi non gocciola più, togli il cono. Il fondo è piatto: ben fatto.',l:[.67,.88],q:.3})]},

{id:'origami',n:'Origami',r:'20 g · 320 g d’acqua',p:[
 P.metti('origami','Appoggia il filtro a onde','Le pieghe della carta entrano in quelle della ceramica. Non serve piegarla.'),
 P.bagna('origami','Con molta acqua: la ceramica fredda ruba calore al caffè. Poi butta l’acqua.'),P.dose('origami',20),
 P.versa('origami',{t:'Versa 50 g al centro',s:'In circa 10 secondi. L’acqua si allarga da sola e bagna tutto.',a:0,b:50,ctr:1,st:[.02,.18],pk:[.4],l:[0,.06]}),
 P.aspetta('origami',{t:'Aspetta 30 secondi'}),
 P.versa('origami',{t:'Versa altre 3 volte, 90 g',s:'A spirale lenta, 30 secondi ogni versata. Fra una e l’altra aspetta 15 secondi. Arrivi a 320 g.',a:50,b:320,n:3,st:[.05,.2,.2,.3],pk:[.75,.75,.75],l:[.1,.68]}),
 P.scola('origami',{s:'Circa un minuto. Quando quasi non gocciola più, togli il cono.',l:[.68,.9],q:.3})]},

{id:'chemex',n:'Chemex',r:'30 g · 500 g d’acqua',p:[
 P.metti('chemex','Apri il filtro a cono','Tre strati di carta da un lato, uno dall’altro. I tre strati vanno verso il beccuccio.'),
 P.bagna('chemex','La carta è spessa: bagnala bene. Poi butta l’acqua tenendo fermo il filtro.'),P.dose('chemex',30),
 P.versa('chemex',{t:'Versa 75 g e mescola piano',s:'In 10 secondi. Poi un cucchiaino, con delicatezza, finché tutto è bagnato.',a:0,b:75,st:[.02,.18],pk:[.4],l:[0,.05]}),
 P.aspetta('chemex',{t:'Aspetta 35 secondi',l:.06}),
 P.versa('chemex',{t:'Versa fino a 300 g',s:'A cerchi, in circa 30 secondi. Poi lascia scendere il livello di un centimetro.',a:75,b:300,st:[.05,.55],pk:[.8],l:[.1,.35]}),
 P.versa('chemex',{t:'Versa fino a 500 g',s:'Ancora a cerchi, in 25 secondi. Alla fine fai fare alla caraffa un solo giro, piano.',a:300,b:500,st:[.5,.7],pk:[.85],l:[.38,.62]}),
 P.scola('chemex',{s:'Dall’inizio passano fra 4 minuti e mezzo e 5 e mezzo. Poi solleva il filtro e servi.',l:[.62,.92],q:.7,fermo:1})]},

{id:'switch',n:'Switch',r:'15 g · 250 g d’acqua',p:[
 P.piega('switch'),P.bagna('switch','La levetta è giù: valvola aperta, l’acqua scende. Poi buttala dalla caraffa.'),
 {d:4.5,t:'Chiudi la valvola',s:'Porta su la levetta. Adesso il cono trattiene l’acqua.',f:t=>{CONO('switch');mid(()=>{const q=1-ph(t,1,1.8);carafe(0);cone({sw:q,swc:FUOCO});arrow(CX+52,mix(112,128,q),-Math.PI/2,8,q>.02?ON:OFF);txt(q>.5?L('aperta','open'):L('chiusa','closed'),CX+74,146,12.5,ON)})}},
 {...P.dose('switch',15),pre:0},
 P.versa('switch',{t:'Versa 50 g, a spirale',s:'In 10 secondi. Poi ruota piano: tutto il caffè deve bagnarsi.',a:0,b:50,shut:1,st:[.02,.25],pk:[.25],l:[0,0]}),
 P.aspetta('switch',{t:'Aspetta 45 secondi',s:'La valvola è chiusa: il caffè resta in ammollo e non gocciola.',shut:1,l:0,q:.25}),
 P.versa('switch',{t:'Versa fino a 150, poi 250 g',s:'15 secondi, 30 di attesa, altri 15 secondi. La valvola resta chiusa.',a:50,b:250,n:2,shut:1,st:[.25,.6,1],pk:[.6,1],l:[0,0]}),
 {d:9,t:'Apri la valvola',s:'Abbassa la levetta: il caffè scende in circa un minuto e mezzo.',f:t=>{CONO('switch');mid(()=>{const q=ph(t,.8,1.5),k=ph(t,1.5,7.6),l=k*.85;carafe(l);if(t>1.5&&t<8)drops(t,mix(2.4,.7,k),l);cone({bed:1,liq:1-k,sw:q,swc:t<2.6?FUOCO:ON});if(t<2.6)arrow(CX+52,mix(112,128,q),Math.PI/2,8,ON);txt(q<.5?L('chiusa','closed'):L('aperta','open'),CX+74,146,12.5,ON)})}}]},

{id:'gina',n:'Gina',r:'18 g · 288 g d’acqua',p:[
 P.piega('gina'),P.bagna('gina','La valvola sotto il cono è tutta aperta. Poi butta l’acqua della caraffa.'),P.dose('gina',18),
 P.versa('gina',{t:'Versa 36 g',s:'In 10 secondi, bagnando tutto il caffè. La valvola resta aperta.',a:0,b:36,st:[.02,.18],pk:[.4],l:[0,.06]}),
 P.aspetta('gina',{t:'Aspetta 30 secondi',s:'Prima ruota piano la base. Poi il caffè si gonfia e fa bolle: esce il gas.'}),
 P.versa('gina',{t:'Versa fino a 170 g',s:'Lento, in cerchi, in 30 secondi. Poi aspetta 20 secondi.',a:36,b:170,st:[.05,.35],pk:[.8],l:[.1,.35]}),
 P.versa('gina',{t:'Versa fino a 288 g',s:'Ancora in cerchi, in 25 secondi.',a:170,b:288,st:[.35,.6],pk:[.85],l:[.38,.62]}),
 P.scola('gina',{s:'Poco più di un minuto. Il fondo resta piatto. Togli la caraffa e servi.',l:[.62,.88],q:.6,fermo:1})]},

{id:'afa',n:'aFA',r:'18 g · 300 g d’acqua',p:[
 {d:4.5,t:'Metti il filtro di carta',s:'Il disco da 73 mm va sul fondo della parte di sopra, sul filtro di ceramica.',f:t=>{CONO('afa');mid(()=>{carafe(0);const y=mix(-74,0,ph(t,.5,2.8));cone({paper:y>-60?1:0,py:y});if(y<-54)ell(CX,BY-1+y,26,4.5,CARTA)})}},
 P.bagna('afa','La carta aderisce e la ceramica si scalda. Poi butta l’acqua dal beccuccio.'),P.dose('afa',18,'Scuoti piano per renderlo piatto. Poi porta la bilancia a zero.'),
 P.versa('afa',{t:'Versa 45 g',s:'In 10 secondi, bagnando tutto il caffè.',a:0,b:45,st:[.02,.15],pk:[.35],l:[0,.06]}),
 P.aspetta('afa',{t:'Aspetta 30 secondi'}),
 P.versa('afa',{t:'Versa a spirale fino a 170 g',s:'Lento, in 30 secondi.',a:45,b:170,st:[.05,.45],pk:[.65],l:[.1,.25]}),
 P.versa('afa',{t:'Versa al centro fino a 300 g',s:'Un filo d’acqua fermo in mezzo, in 30 secondi.',a:170,b:300,ctr:1,st:[.45,.8],pk:[.95],l:[.28,.42]}),
 {d:8,t:'Copri e aspetta',s:'Circa 4 minuti. L’acqua scende da sola, per gravità.',f:t=>{CONO('afa');mid(()=>{const k=ph(t,1.6,7.4),l=mix(.42,.95,k);carafe(l);if(t<7.4)drops(t,1.3,l);cone({bed:1,liq:.8*(1-k),lid:mix(-44,0,ph(t,.3,1.4))})})}},
 {d:6.5,t:'Togli la parte di sopra e servi',s:'In tutto passano fra 5 minuti e 6 e mezzo.',f:t=>{CONO('afa');mid(()=>{if(t<1.3){carafe(.95);at(0,-ph(t,0,1.2)*60,()=>{g.globalAlpha=1-ph(t,.6,1.2);cone({bed:1,lid:0});g.globalAlpha=1})}});if(t>=1.3){CX=120;versa(t,{t0:1.3,t1:6.4,tip:TIP(),a:.75,to:[70,112],f:r=>carafe(.95*r+.02,{c:ON})})}}}]},

{id:'moka',n:'Moka',r:'15 g · 160 g d’acqua',p:[
 {d:5,t:'Scalda l’acqua a parte',s:'Nel bollitore, fino al bollore. Così la moka sta meno sul fuoco e il caffè è meno amaro.',f:t=>{const k=ph(t,.5,2.5);steam(124,116,t,k);flame(124,1,t);g.save();g.translate(14,152);g.scale(1.25,1.25);bollitore();g.restore()}},
 {d:6,t:'Riempi fin sotto la valvola',s:'Acqua calda, senza coprire la valvola: è la sicurezza della moka.',f:t=>{const w=ph(t,.7,3.8),on=ph(t,.5,.7)-ph(t,3.7,3.9);mokaBase({w});kettle(120,96,on,mix(208,176,w),()=>{g.beginPath();g.ellipse(120,150,27,5,0,0,Math.PI);st(ON,2.8)});if(t>3.6)occhio(97,181,t);if(t>3.6)txt(L('valvola','valve'),66,185,12.5,FUOCO,'right')}},
 {d:7,t:'Metti il filtro e 15 g di caffè',s:'Riempi e livella con un dito. Non premere: l’acqua deve passare.',f:t=>{const y=mix(-70,0,ph(t,.2,1.3)),u=t-1.4,b=ph(u,.5,2.8);if(u>0)dose(u,120,146,96);mokaBase({w:1,fil:1,fy:y,bed:b})}},
 {d:7.5,t:'Avvita forte, con un canovaccio',s:'La base scotta. Poi fuoco medio-basso, con il coperchio aperto.',f:t=>{const k=ph(t,.4,2.2),y=mix(-46,0,k),r=t>2.2&&t<4;flame(120,ph(t,4.6,5.2),t);mokaBase({w:1,fil:1,bed:1});at(r?Math.sin(t*9)*1.2:0,y,()=>mokaTop({lid:ph(t,4.2,5)}));if(r){g.beginPath();g.ellipse(120,226,46,9,0,.3,2.6);st(ON,4);arrow(163,229,-.9,9,ON)}}},
 {d:9,t:'Appena gorgoglia, togli',s:'Il caffè sale lento dalla colonnina, in un minuto e mezzo circa. Al primo gorgoglio via dal fuoco.',f:t=>{const k=ph(t,.8,6.4),o=ph(t,6.9,7.8);flame(120-o*44,1-o,t);at(o*18,-o*12,()=>{mokaBase({w:1-k*.85,fil:1,bed:1});mokaTop({l:k*.9,flow:t>.8&&t<6.6,t})});if(t>5.6&&t<7.4)steam(120,72,t)}},
 {d:6,t:'Raffredda la base e versa',s:'Pochi secondi sotto l’acqua fredda: l’estrazione si ferma. Poi mescola e servi.',f:t=>{const on=ph(t,.8,1.1)-ph(t,4.8,5.1);mokaBase({w:.15,fil:1,bed:1});mokaTop({l:.9,lid:0});tube(()=>{g.beginPath();g.moveTo(-10,120);g.lineTo(46,120);g.quadraticCurveTo(60,120,60,136)},ON,11);if(on>.03){g.beginPath();g.moveTo(60,143);g.lineTo(60,178);g.quadraticCurveTo(62,186,80,188);st(H2O[1],5*on);g.beginPath();g.moveTo(80,188);g.quadraticCurveTo(74,214,76,236);st(H2O[0],6*on);g.beginPath();g.moveTo(60,186);g.lineTo(58,236);st(H2O[0],4*on)}}}]},

{id:'cuccumella',n:'Cuccumella',r:'20 g · 230 g d’acqua',p:[
 {d:5.5,t:'Acqua nella caldaia',s:'230 g nella parte senza beccuccio, fin sotto il forellino in alto.',f:t=>{const w=ph(t,.7,3.8),on=ph(t,.5,.7)-ph(t,3.7,3.9);cucc({w});kettle(120,88,on,mix(206,168,w),()=>{g.beginPath();g.ellipse(120,140,30,4.8,0,0,Math.PI);st(ON,2.8)});if(t>3.6)occhio(143,157,t)}},
 {d:7,t:'Metti 20 g di caffè nel filtro',s:'Livella senza premere. Chiudi il filtro con il suo coperchietto forato.',f:t=>{const y=mix(-60,0,ph(t,.2,1.3)),u=t-1.4,b=ph(u,.5,2.8);if(u>0)dose(u,120,142,82);cucc({w:1,fil:1,fy:y,bed:b});if(t>4.6)at(0,mix(-40,0,ph(t,4.7,5.8)),()=>{g.beginPath();g.ellipse(120,139,24,4.5,0,0,TAU);fl(CORPO);st(ON,2.6);for(let i=-2;i<3;i++)ell(120+i*8,139,1.3,1,ON)})}},
 {d:6,t:'Incastra sopra l’altra parte',s:'Va a testa in giù, con il beccuccio rivolto in basso. Poi fuoco medio.',f:t=>{flame(120,ph(t,3.4,4),t);const y=mix(-58,0,ph(t,.4,2.6));becco(0,y);cucc({w:1,fil:1,bed:1,topY:y})}},
 {d:6.5,t:'Aspetta il vapore',s:'Circa 5 minuti. Quando esce dal forellino l’acqua bolle: spegni.',f:t=>{const k=ph(t,2.4,3.4);flame(120,spegni(t,5.2,5.8),t);becco(0,0);cucc({w:1,fil:1,bed:1,topY:0});if(k>.02){g.globalAlpha=k;for(let i=0;i<3;i++){const p=(t*.7+i/3)%1;g.globalAlpha=k*Math.sin(p*Math.PI);g.beginPath();g.moveTo(152+p*22,157-p*6);g.bezierCurveTo(158+p*22,152-p*6,162+p*22,162-p*6,168+p*22,156-p*6);st(TESTO,2.8)}g.globalAlpha=1;occhio(143,157,t)}}},
 {d:5,t:'Capovolgi in un gesto solo',s:'Lontano dal fuoco, un canovaccio, una mano sopra e una sotto. Tienile strette insieme.',f:t=>{const k=ph(t,1,2.6);becco(k,0);cucc({w:1,fil:1,bed:1,topY:0,flip:k});if(k<.05||k>.98){}g.beginPath();g.arc(120,140,102,-.75,.55);st(k<1?ON:OFF,4);arrow(120+Math.cos(.62)*102,140+Math.sin(.62)*102,.62+Math.PI/2,9,k<1?ON:OFF)}},
 {d:9,t:'Lascia scendere',s:'Da 5 a 8 minuti. Un cono di carta sul beccuccio, il cuppetiello, trattiene l’aroma.',f:t=>{const k=ph(t,1.4,8.2);becco(1,0);cucc({w:1-k,l:k*.95,fil:1,bed:1,topY:0,flip:1});if(t<8.2)drops(t,1.4,k*.95,0,120,144,210,162);at(mix(-26,0,ph(t,.2,1.2)),mix(-26,0,ph(t,.2,1.2)),()=>{poly([[41,128],[49,160],[74,138]],1);fl(CARTA);st(OFF,1.4)})}},
 {d:6.5,t:'Togli la parte di sopra e servi',s:'Con il canovaccio: è ancora calda.',f:t=>{const o=ph(t,.1,1.1);if(t<1.3){at(0,-o*50,()=>{g.globalAlpha=1-ph(t,.5,1.1);cucc({fil:1,bed:1,flip:1});g.globalAlpha=1});becco(1,0);cuB1(.95)}else versa(t,{t0:1.3,t1:6.4,tip:[55,146],a:.8,to:[66,112],f:r=>{becco(1,0);cuB1(.95*r+.02)}})}}]},

{id:'ibrik',n:'Ibrik',r:'7 g · 70 g d’acqua',p:[
 {d:5,t:'Metti 7 g di caffè',s:'Macinato finissimo, una polvere. Se vuoi lo zucchero, va messo adesso.',f:t=>{const b=ph(t,.5,2.8);dose(t,104,120,64);ibrik({bed:b})}},
 {d:8,t:'Aggiungi 70 g d’acqua e mescola',s:'Fredda o tiepida. Mescola bene ora: sul fuoco non si tocca più.',f:t=>{const w=ph(t,.6,3),on=ph(t,.4,.6)-ph(t,2.9,3.1),m=ph(t,4,4.4)-ph(t,7,7.5),x=Math.sin(t*6)*12;if(t>3.6&&t<7.6)at(0,mix(-60,0,m),()=>spoon(104+x,182,.12+x*.006));ibrik({w,bed:1-ph(t,4.2,6.5),k:t>4.6?TE:H2O});if(t<3.6)brocca(104,74,on,mix(200,146,w),()=>{g.beginPath();g.ellipse(104,118,25,5.5,0,0,Math.PI);st(ON,3)})}},
 {d:6,t:'Fuoco basso, senza mescolare',s:'Circa 2 minuti. Guarda i bordi: comincia a formarsi la schiuma.',f:t=>{flame(104,1,t);ibrik({w:1,k:TE,foam:ph(t,2.4,5.6)*.3})}},
 {d:6,t:'La schiuma sale: togli',s:'Prima che bolla o trabocchi. Aspetta che scenda.',f:t=>{const f=mix(.3,1,ph(t,.3,2.4))-ph(t,3.4,5)*.75,o=ph(t,2.5,3.2);flame(104,1,t);at(0,-o*34,()=>ibrik({w:1,k:TE,foam:f}));if(t>2.4&&t<4)arrow(166,186,-Math.PI/2,10,ON)}},
 {d:9,t:'Ripeti altre due volte',s:'Di nuovo sul fuoco, sale, togli. In tutto la schiuma sale tre volte.',f:t=>{const u=t%4.5,n=t<4.5?2:3,f=mix(.25,1,ph(u,.4,2.2))-ph(u,2.9,4.2)*.75,o=ph(u,2.2,2.7)-ph(u,3.9,4.4);flame(104,1,t);at(0,-o*34,()=>ibrik({w:1,k:TE,foam:f}));txt(L(`${n} di 3`,`${n} of 3`),190,190,17,ON)}},
 {d:6.5,t:'Versa piano, con la schiuma',s:'In una tazzina. Aspetta un minuto prima di bere: la polvere scende sul fondo.',f:t=>versa(t,{t0:.4,t1:6.2,tip:[74,113],a:.95,to:[70,146],k:TE,f:r=>ibrik({w:r*.95+.03,k:TE})})}]},

{id:'jebena',n:'Jebena',r:'30 g · 330 g d’acqua',p:[
 {d:7,t:'Scalda 330 g d’acqua',s:'Nella jebena, a fuoco medio. È pronta quando dal collo sale il vapore, prima del bollore.',f:t=>{flame(116,1,t);steam(116,56,t,ph(t,3,4.2));jebena({w:1})}},
 {d:6,t:'Fuori dal fuoco, 30 g di caffè',s:'Macinato fine. Con un imbuto scende nel collo senza cadere fuori.',f:t=>{const b=ph(t,1,3.6);if(t>.4&&t<4)dose(t-.4,116,46,22);jebena({w:1,k:t>2.4?TE:H2O,bed:b,ring:1});if(t<5)at(0,-ph(t,4.2,5)*50,()=>{{const q=()=>poly([[98,40],[111,60],[111,76],[121,76],[121,60],[134,40]],1);q();fl(ALU);vol(q,98,134,1,{y0:42,y1:78,wf:y=>y<60?mix(18,5,(y-40)/20):5,passo:2.8});q();st(ON,2.8)};ell(116,40,18,4,b>.05&&b<.98?COF[0]:BUCO,ON,2.6)})}},
 {d:7,t:'Rimetti sul fuoco e guarda il collo',s:'Circa un minuto e mezzo. Appena salgono vapore e schiuma, togli: non deve bollire.',f:t=>{const f=ph(t,1,4.2)-ph(t,5.4,6.8)*.9,o=ph(t,4.3,5.1);flame(116,1-ph(t,5,5.5),t);steam(116,56,t,ph(t,3,4)-ph(t,5.4,6.4));at(0,-o*14,()=>jebena({w:1,k:TE,foam:Math.max(.001,f),bed:.6}))}},
 {d:6,t:'Lasciala riposare 3 minuti',s:'Appoggiata sul suo anello. La polvere scende nella pancia.',f:t=>{const k=ph(t,.4,5);jebena({w:1,k:TE,bed:mix(.3,1.5,k),ring:1});for(let i=0;i<14;i++){const u=(i*.7549)%1,v=(t*.22+i*.29)%1;g.globalAlpha=(1-k)*.9;ell(88+u*56,152+v*44,1.8,1.8,COF[1])}g.globalAlpha=1}},
 {d:7,t:'Versa in un filo unico',s:'Senza fermarti da una tazzina all’altra: così il fondo resta dentro.',f:t=>versa(t,{t0:.4,t1:6.6,tip:[57,117],a:.8,to:[60,122],k:TE,f:r=>jebena({w:r*.9+.05,k:TE})})}]},

{id:'frenchpress',n:'French press',r:'30 g · 500 g d’acqua',p:[
 {d:5.5,t:'Metti 30 g di caffè',s:'Macinatura media. Poi porta la bilancia a zero.',f:t=>{const b=ph(t,.5,2.8);scale(t<4.4?30*b:0,ON,116);dose(t,116,196,44);fpress({bed:b})}},
 {d:6.5,t:'Versa 500 g d’acqua bollente',s:'Tutta di seguito, bagnando tutto il caffè. Non mescolare.',f:t=>{const w=ph(t,.7,4.8),on=ph(t,.5,.7)-ph(t,4.7,4.9);scale(500*w,ON,116);fpress({w,bed:1-w,crust:ph(t,1.5,4.8),k:t>2.5?COF:H2O});kettle(116,40,on,mix(196,106,w),()=>{g.beginPath();g.ellipse(116,84,34,6,0,0,Math.PI);st(ON,3)})}},
 {d:6,t:'Aspetta 4 minuti',s:'Il caffè sale e forma una crosta. Lasciala stare.',f:t=>{fpress({w:1,crust:mix(1,1.5,ph(t,0,3)),k:TE});steam(116,80,t)}},
 {d:7,t:'Rompi la crosta',s:'Tre passate con il cucchiaio. Poi togli la schiuma rimasta sopra.',f:t=>{const e=ph(t,.3,1)-ph(t,5.6,6.4),q=ph(t,1,5),x=Math.sin(cl((t-1)/4)*3*TAU)*22;fpress({w:1,crust:1.5*(1-q),susp:q,k:TE});at(0,mix(-50,0,e),()=>{g.globalAlpha=cl(e*3);spoon(116+x*.9,112,.18);g.globalAlpha=1})}},
 {d:7,t:'Aspetta altri 6 minuti',s:'La polvere scende sul fondo da sola. Più aspetti, più la tazza è pulita.',f:t=>{const k=ph(t,.4,5.6);fpress({w:1,susp:1-k,bed:k,k:TE})}},
 {d:9.5,t:'Stantuffo solo fino al caffè',s:'Fermati in superficie, senza schiacciare il fondo. Poi versa piano.',f:t=>{const p=mix(-34,8,ph(t,.5,2.6));if(t<3.6){at(0,20,()=>fpress({w:1,bed:1,k:TE,pl:p}));if(t>2.6)txt(L('fermati qui','stop here'),232,96,12.5,FUOCO,'right')}else versa(t,{t0:3.6,t1:9.3,tip:[71,86],a:.95,to:[58,124],k:TE,f:r=>at(0,20*(1-ph(t,3.6,4.6)),()=>fpress({w:r*.8+.12,k:TE,pl:8}))})}}]},

{id:'aeropress',n:'AeroPress',r:'11 g · 200 g d’acqua',p:[
 {d:6,t:'Metti il filtro e avvita',s:'Il dischetto di carta va nel tappo. Avvita il tappo e appoggia tutto sulla tazza.',f:t=>{const k=ph(t,2.6,3.8),d=ph(t,4.4,5.4);mug(0,d>0?ON:OFF);at(0,mix(-34,0,d),()=>{apress({cap:mix(30,0,k),paper:t<3.8,pp:mix(-30,0,ph(t,.4,1.8))})})}},
 {d:5,t:'Metti 11 g di caffè',s:'Macinatura medio-fine. Livella scuotendo piano.',f:t=>{const b=ph(t,.5,2.8);mug(0);dose(t,120,150,42);apress({bed:b})}},
 {d:6,t:'Versa 200 g d’acqua',s:'Bollente, in 10 secondi, bagnando tutto il caffè.',f:t=>{const w=ph(t,.7,4.4),on=ph(t,.5,.7)-ph(t,4.3,4.5);mug(w*.06);apress({w,bed:1,k:t>2.8?COF:H2O});if(t>1.6)drops(t,1,0,0,120,191,234,228);kettle(120,42,on,mix(158,94,w),()=>{g.beginPath();g.ellipse(120,84,22,4.5,0,0,Math.PI);st(ON,2.8)})}},
 {d:6,t:'Infila lo stantuffo di 1 cm',s:'Fa da tappo e il caffè smette di gocciolare. Aspetta 2 minuti.',f:t=>{const p=mix(-26,-2,ph(t,.5,2.2));mug(.07);apress({w:.93,bed:1,k:TE,pl:p});if(t>.4&&t<2.4)arrow(166,56,Math.PI/2,9,ON)}},
 {d:5,t:'Fai ruotare, piano',s:'Tre giri, tenendo insieme tazza e cilindro. Poi 30 secondi fermo.',f:t=>{const e=ph(t,.2,.7)-ph(t,4,4.6),a=cl((t-.6)/3.6)*3*TAU;at(-30+Math.cos(a)*6*e,Math.sin(a)*3*e,()=>{mug(.07,ON);apress({w:.93,bed:1,k:TE,pl:-2})});alto({turn:a})}},
 {d:8,t:'Premi lento, 30 secondi',s:'Con il peso del braccio, sempre uguale. Fermati quando senti il sibilo.',f:t=>{const k=ph(t,.6,6.6),p=mix(-2,66,k);mug(.07+k*.85);apress({w:mix(.93,.19,k),bed:1,k:TE,pl:p});if(k>.01&&k<.99)pioggia(t,.07+k*.85);if(k<.98)arrow(166,44+p*.5,Math.PI/2,10,ON)}}]},

{id:'coldbrew',n:'Cold brew',r:'60 g · 500 g d’acqua fredda',p:[
 {d:5,t:'Metti 60 g di caffè',s:'Macinato molto grosso, in un barattolo di vetro.',f:t=>{const b=ph(t,.5,2.8);dose(t,120,186,48);vaso({bed:b})}},
 {d:8.5,t:'Aggiungi 500 g d’acqua fredda',s:'Mescola piano, finché tutto il caffè è bagnato.',f:t=>{const w=ph(t,.6,3.6),on=ph(t,.4,.6)-ph(t,3.5,3.7),m=ph(t,4.4,4.9)-ph(t,7.4,8),x=Math.sin(t*5)*16,q=ph(t,4.8,7);if(t>4.2&&t<8.1)at(0,mix(-60,0,m),()=>{g.globalAlpha=cl(m*2);spoon(120+x,150,.06);g.globalAlpha=1});vaso({w,bed:1-q*.6,mixd:q});if(m>.5)line([[120+x+4,86],[120+x+3,140]],ON,4);if(t<4.2)brocca(120,62,on,mix(200,118,w),()=>{g.beginPath();g.ellipse(120,92,26,5,0,0,Math.PI);st(ON,2.8)})}},
 {d:5,t:'Copri e metti in frigo',s:'Un coperchio o della pellicola.',f:t=>{const f=ph(t,2.2,3.2);g.globalAlpha=f;g.beginPath();g.roundRect(48,26,144,212,10);fl(VETRO);st(OFF,3);line([[50,222],[190,222]],OFF,2);line([[182,120],[182,160]],OFF,4);g.globalAlpha=1;vaso({w:1,bed:.4,mixd:1,lid:mix(-44,0,ph(t,.4,1.7))})}},
 {d:8,t:'Aspetta da 12 a 16 ore',s:'Una notte. L’acqua si scurisce piano, senza che tu faccia niente.',f:t=>{const k=cl((t-.4)/7),a=Math.PI*(1-k*1.0),x=120+Math.cos(a)*92,y=88-Math.sin(a)*56;ell(x,y,13,13,CARTA);ell(x+6,y-4,11,11,BG);vaso({w:1,bed:mix(.4,1,k),mixd:1-k,k:k<.12?H2O:k<.3?['#8C9A90','#AEB8AE']:k<.55?['#7D7360','#9C917C']:TE,lid:0});txt(Math.round(k*14)+L(' ore',' hours'),120,150,20,'#FFFFFF')}},
 {d:8,t:'Filtra due volte',s:'Prima con un colino fine, poi con un filtro di carta: niente polvere nella tazza.',f:t=>{versa(t,{t0:.4,t1:7.6,tip:[94,92],a:1.05,to:[62,104],k:TE,noCup:0,cupL:.95,y1:244,f:r=>vaso({w:r*.85+.05,k:TE})});poly([[36,176],[62,206],[88,176]],1);fl(CARTA);st(OFF,1.4);g.beginPath();g.ellipse(62,176,26,5,0,0,TAU);fl(CARTA2);st(ON,2.8);if(t>1.6&&t<6.2){line([[62,108],[62,177]],TE[1],4)}}},
 {d:6.5,t:'Allungalo e bevi',s:'È un concentrato: aggiungi acqua fredda o ghiaccio, a piacere. In frigo dura 3 o 4 giorni.',f:t=>{const w=ph(t,1.8,4.2),on=ph(t,1.6,1.8)-ph(t,4.1,4.3),p=()=>poly([[84,110],[92,214],[148,214],[156,110]],1);p();fl(VETRO);const l=mix(172,128,w);cont(p,120,l,mix(30,34,w),w>.5?['#77543F','#96705A']:TE);for(const[i,[x,y]]of[[104,l+2],[128,l+7],[116,l+22]].entries()){const q=ph(t,.2+i*.3,.9+i*.3);at(x,mix(-20,y,q),()=>{g.rotate(.25*(i-1));g.beginPath();g.roundRect(-10,-10,20,20,4);g.fillStyle='rgba(203,228,226,.45)';g.fill();st(H2O[1],2.4)})}p();st(ON,3);ell(120,110,36,6,null,ON,2.8);if(t<4.8)brocca(120,72,on,l,()=>{g.beginPath();g.ellipse(120,110,36,6,0,0,Math.PI);st(ON,2.8)})}}]}
];
// beccuccio della cuccumella: segue il ribaltamento e sta dietro al corpo
function becco(flip,dy,c=ON){at(0,dy,()=>giro(flip*Math.PI,()=>{const b=()=>{g.beginPath();g.moveTo(149,84);g.bezierCurveTo(167,92,170,112,189,129);g.quadraticCurveTo(188,136,181,138);g.bezierCurveTo(163,126,161,114,149,110);g.closePath();};b();fl(ALU);tratti(b,150,112,184,139,9,12);b();st(c,3)}))}
// parte col beccuccio, dritta, da sola
function cuB1(l){tube(()=>{g.beginPath();g.moveTo(150,157);g.bezierCurveTo(166,150,172,156,171,170);g.quadraticCurveTo(171,184,165,193)},ON,9.5,NERO);cuA();fl(ALU);if(l>.01)cont(cuA,120,mix(211,158,l),29,COF);vol(cuA,90,150);cuA();st(ON,3);anello(140,ON);ell(120,140,30,4.8,BUCO,ON,2.6)}
// Switch: durante la dose la valvola è chiusa
METODI.find(m=>m.id=='switch').p[3].f=(f=>t=>{SW=0;f(t);SW=1})(METODI.find(m=>m.id=='switch').p[3].f);

const TRAD={
"Piega il filtro": "Fold the filter",
"Ripiega il bordo cucito della carta, aprila a cono e appoggiala dentro.": "Fold back the sealed edge of the paper, open it into a cone and set it inside.",
"Bagnalo con acqua calda": "Rinse it with hot water",
"La carta aderisce e perde il suo sapore. Poi butta l’acqua della caraffa.": "The paper sticks to the cone and loses its taste. Then throw away the water in the carafe.",
"Scuoti piano per renderlo piatto. Poi porta la bilancia a zero.": "Shake gently to level it. Then set the scale to zero.",
"Fai ruotare tutto, piano": "Swirl everything, gently",
"Una mano sul manico, l’altra tiene fermo il cono. Tutto il caffè deve bagnarsi.": "One hand on the handle, the other holding the cone still. All the coffee must get wet.",
"Il caffè si gonfia e fa bolle: esce il gas. Non versare ancora.": "The coffee swells and bubbles: gas is escaping. Don't pour yet.",
"Lascia scendere": "Let it drain",
"Versa 50 g, a spirale": "Pour 50 g, in a spiral",
"Parti dal centro, allarga piano, torna al centro. In circa 15 secondi.": "Start at the centre, widen slowly, come back to the centre. In about 15 seconds.",
"Aspetta 25 secondi": "Wait 25 seconds",
"Versa altre 4 volte, 50 g": "Pour 4 more times, 50 g",
"Sempre a spirale, una versata ogni 15 secondi, fino a 250 g. Alla fine ruota piano.": "Always in a spiral, one pour every 15 seconds, up to 250 g. At the end, swirl gently.",
"Poco più di un minuto. Quando quasi non gocciola più, togli il cono. Il fondo è piatto: ben fatto.": "A little over a minute. When it has almost stopped dripping, take the cone off. The bed is flat: well done.",
"Appoggia il filtro a onde": "Set the wave filter in place",
"Le pieghe della carta entrano in quelle della ceramica. Non serve piegarla.": "The folds of the paper fit into those of the ceramic. No need to fold it.",
"Con molta acqua: la ceramica fredda ruba calore al caffè. Poi butta l’acqua.": "Use plenty of water: cold ceramic steals heat from the coffee. Then throw the water away.",
"Versa 50 g al centro": "Pour 50 g in the centre",
"In circa 10 secondi. L’acqua si allarga da sola e bagna tutto.": "In about 10 seconds. The water spreads by itself and wets everything.",
"Aspetta 30 secondi": "Wait 30 seconds",
"Versa altre 3 volte, 90 g": "Pour 3 more times, 90 g",
"A spirale lenta, 30 secondi ogni versata. Fra una e l’altra aspetta 15 secondi. Arrivi a 320 g.": "In a slow spiral, 30 seconds each pour. Wait 15 seconds in between. You reach 320 g.",
"Circa un minuto. Quando quasi non gocciola più, togli il cono.": "About a minute. When it has almost stopped dripping, take the cone off.",
"Apri il filtro a cono": "Open the filter into a cone",
"Tre strati di carta da un lato, uno dall’altro. I tre strati vanno verso il beccuccio.": "Three layers of paper on one side, one on the other. The three layers go towards the spout.",
"La carta è spessa: bagnala bene. Poi butta l’acqua tenendo fermo il filtro.": "The paper is thick: rinse it well. Then pour the water out, holding the filter in place.",
"Versa 75 g e mescola piano": "Pour 75 g and stir gently",
"In 10 secondi. Poi un cucchiaino, con delicatezza, finché tutto è bagnato.": "In 10 seconds. Then use a teaspoon, softly, until everything is wet.",
"Aspetta 35 secondi": "Wait 35 seconds",
"Versa fino a 300 g": "Pour up to 300 g",
"A cerchi, in circa 30 secondi. Poi lascia scendere il livello di un centimetro.": "In circles, in about 30 seconds. Then let the level drop by a centimetre.",
"Versa fino a 500 g": "Pour up to 500 g",
"Ancora a cerchi, in 25 secondi. Alla fine fai fare alla caraffa un solo giro, piano.": "In circles again, in 25 seconds. At the end give the carafe a single, gentle swirl.",
"Dall’inizio passano fra 4 minuti e mezzo e 5 e mezzo. Poi solleva il filtro e servi.": "From the start it takes between 4 and a half and 5 and a half minutes. Then lift out the filter and serve.",
"La levetta è giù: valvola aperta, l’acqua scende. Poi buttala dalla caraffa.": "The lever is down: the valve is open and the water drains. Then empty the carafe.",
"Chiudi la valvola": "Close the valve",
"Porta su la levetta. Adesso il cono trattiene l’acqua.": "Lift the lever. Now the cone holds the water.",
"In 10 secondi. Poi ruota piano: tutto il caffè deve bagnarsi.": "In 10 seconds. Then swirl gently: all the coffee must get wet.",
"Aspetta 45 secondi": "Wait 45 seconds",
"La valvola è chiusa: il caffè resta in ammollo e non gocciola.": "The valve is closed: the coffee steeps and nothing drips.",
"Versa fino a 150, poi 250 g": "Pour up to 150, then 250 g",
"15 secondi, 30 di attesa, altri 15 secondi. La valvola resta chiusa.": "15 seconds, a 30-second wait, another 15 seconds. The valve stays closed.",
"Apri la valvola": "Open the valve",
"Abbassa la levetta: il caffè scende in circa un minuto e mezzo.": "Push the lever down: the coffee drains in about a minute and a half.",
"La valvola sotto il cono è tutta aperta. Poi butta l’acqua della caraffa.": "The valve under the cone is fully open. Then throw away the water in the carafe.",
"Versa 36 g": "Pour 36 g",
"In 10 secondi, bagnando tutto il caffè. La valvola resta aperta.": "In 10 seconds, wetting all the coffee. The valve stays open.",
"Prima ruota piano la base. Poi il caffè si gonfia e fa bolle: esce il gas.": "First swirl the base gently. Then the coffee swells and bubbles: gas is escaping.",
"Versa fino a 170 g": "Pour up to 170 g",
"Lento, in cerchi, in 30 secondi. Poi aspetta 20 secondi.": "Slowly, in circles, in 30 seconds. Then wait 20 seconds.",
"Versa fino a 288 g": "Pour up to 288 g",
"Ancora in cerchi, in 25 secondi.": "In circles again, in 25 seconds.",
"Poco più di un minuto. Il fondo resta piatto. Togli la caraffa e servi.": "A little over a minute. The bed stays flat. Take out the carafe and serve.",
"Metti il filtro di carta": "Put in the paper filter",
"Il disco da 73 mm va sul fondo della parte di sopra, sul filtro di ceramica.": "The 73 mm disc goes at the bottom of the upper part, on the ceramic filter.",
"La carta aderisce e la ceramica si scalda. Poi butta l’acqua dal beccuccio.": "The paper sticks and the ceramic warms up. Then pour the water out through the spout.",
"Versa 45 g": "Pour 45 g",
"In 10 secondi, bagnando tutto il caffè.": "In 10 seconds, wetting all the coffee.",
"Versa a spirale fino a 170 g": "Pour in a spiral up to 170 g",
"Lento, in 30 secondi.": "Slowly, in 30 seconds.",
"Versa al centro fino a 300 g": "Pour in the centre up to 300 g",
"Un filo d’acqua fermo in mezzo, in 30 secondi.": "A thin stream held still in the middle, in 30 seconds.",
"Copri e aspetta": "Cover and wait",
"Circa 4 minuti. L’acqua scende da sola, per gravità.": "About 4 minutes. The water falls by itself, by gravity.",
"Togli la parte di sopra e servi": "Take off the upper part and serve",
"In tutto passano fra 5 minuti e 6 e mezzo.": "It takes between 5 and 6 and a half minutes in all.",
"Scalda l’acqua a parte": "Heat the water separately",
"Nel bollitore, fino al bollore. Così la moka sta meno sul fuoco e il caffè è meno amaro.": "In the kettle, up to the boil. The moka then spends less time on the heat and the coffee is less bitter.",
"Riempi fin sotto la valvola": "Fill to just below the valve",
"Acqua calda, senza coprire la valvola: è la sicurezza della moka.": "Hot water, without covering the valve: it is the moka's safety device.",
"Metti il filtro e 15 g di caffè": "Put in the basket and 15 g of coffee",
"Riempi e livella con un dito. Non premere: l’acqua deve passare.": "Fill it and level it with a finger. Don't press: the water has to get through.",
"Avvita forte, con un canovaccio": "Screw it tight, using a cloth",
"La base scotta. Poi fuoco medio-basso, con il coperchio aperto.": "The base is hot. Then medium-low heat, with the lid open.",
"Appena gorgoglia, togli": "As soon as it gurgles, take it off",
"Il caffè sale lento dalla colonnina, in un minuto e mezzo circa. Al primo gorgoglio via dal fuoco.": "The coffee rises slowly from the column, in about a minute and a half. At the first gurgle, off the heat.",
"Raffredda la base e versa": "Cool the base and pour",
"Pochi secondi sotto l’acqua fredda: l’estrazione si ferma. Poi mescola e servi.": "A few seconds under cold water: the extraction stops. Then stir and serve.",
"Acqua nella caldaia": "Water in the boiler",
"230 g nella parte senza beccuccio, fin sotto il forellino in alto.": "230 g in the part without the spout, to just below the small hole near the top.",
"Metti 20 g di caffè nel filtro": "Put 20 g of coffee in the filter",
"Livella senza premere. Chiudi il filtro con il suo coperchietto forato.": "Level it without pressing. Close the filter with its small perforated cap.",
"Incastra sopra l’altra parte": "Fit the other part on top",
"Va a testa in giù, con il beccuccio rivolto in basso. Poi fuoco medio.": "It goes upside down, with the spout pointing down. Then medium heat.",
"Aspetta il vapore": "Wait for the steam",
"Circa 5 minuti. Quando esce dal forellino l’acqua bolle: spegni.": "About 5 minutes. When steam comes out of the small hole the water is boiling: turn off the heat.",
"Capovolgi in un gesto solo": "Turn it over in one movement",
"Lontano dal fuoco, un canovaccio, una mano sopra e una sotto. Tienile strette insieme.": "Away from the heat, with a cloth, one hand above and one below. Hold the two parts tightly together.",
"Da 5 a 8 minuti. Un cono di carta sul beccuccio, il cuppetiello, trattiene l’aroma.": "From 5 to 8 minutes. A paper cone on the spout, the cuppetiello, keeps the aroma in.",
"Con il canovaccio: è ancora calda.": "With the cloth: it is still hot.",
"Metti 7 g di caffè": "Put in 7 g of coffee",
"Macinato finissimo, una polvere. Se vuoi lo zucchero, va messo adesso.": "Ground extremely fine, to a powder. If you want sugar, it goes in now.",
"Aggiungi 70 g d’acqua e mescola": "Add 70 g of water and stir",
"Fredda o tiepida. Mescola bene ora: sul fuoco non si tocca più.": "Cold or lukewarm. Stir well now: once on the heat you leave it alone.",
"Fuoco basso, senza mescolare": "Low heat, no stirring",
"Circa 2 minuti. Guarda i bordi: comincia a formarsi la schiuma.": "About 2 minutes. Watch the edges: the foam starts to form.",
"La schiuma sale: togli": "The foam rises: take it off",
"Prima che bolla o trabocchi. Aspetta che scenda.": "Before it boils or spills over. Wait for it to settle.",
"Ripeti altre due volte": "Repeat twice more",
"Di nuovo sul fuoco, sale, togli. In tutto la schiuma sale tre volte.": "Back on the heat, it rises, take it off. The foam rises three times in all.",
"Versa piano, con la schiuma": "Pour slowly, with the foam",
"In una tazzina. Aspetta un minuto prima di bere: la polvere scende sul fondo.": "Into a small cup. Wait a minute before drinking: the powder sinks to the bottom.",
"Scalda 330 g d’acqua": "Heat 330 g of water",
"Nella jebena, a fuoco medio. È pronta quando dal collo sale il vapore, prima del bollore.": "In the jebena, over medium heat. It is ready when steam rises from the neck, before it boils.",
"Fuori dal fuoco, 30 g di caffè": "Off the heat, 30 g of coffee",
"Macinato fine. Con un imbuto scende nel collo senza cadere fuori.": "Finely ground. With a funnel it goes down the neck without spilling.",
"Rimetti sul fuoco e guarda il collo": "Back on the heat, watch the neck",
"Circa un minuto e mezzo. Appena salgono vapore e schiuma, togli: non deve bollire.": "About a minute and a half. As soon as steam and foam rise, take it off: it must not boil.",
"Lasciala riposare 3 minuti": "Let it rest for 3 minutes",
"Appoggiata sul suo anello. La polvere scende nella pancia.": "Standing on its ring. The powder sinks into the belly.",
"Versa in un filo unico": "Pour in a single stream",
"Senza fermarti da una tazzina all’altra: così il fondo resta dentro.": "Without stopping between one cup and the next: the grounds stay inside.",
"Macinatura media. Poi porta la bilancia a zero.": "Medium grind. Then set the scale to zero.",
"Versa 500 g d’acqua bollente": "Pour 500 g of boiling water",
"Tutta di seguito, bagnando tutto il caffè. Non mescolare.": "All in one go, wetting all the coffee. Don't stir.",
"Aspetta 4 minuti": "Wait 4 minutes",
"Il caffè sale e forma una crosta. Lasciala stare.": "The coffee rises and forms a crust. Leave it alone.",
"Rompi la crosta": "Break the crust",
"Tre passate con il cucchiaio. Poi togli la schiuma rimasta sopra.": "Three passes with the spoon. Then skim off the foam left on top.",
"Aspetta altri 6 minuti": "Wait another 6 minutes",
"La polvere scende sul fondo da sola. Più aspetti, più la tazza è pulita.": "The powder sinks by itself. The longer you wait, the cleaner the cup.",
"Stantuffo solo fino al caffè": "Plunger only down to the coffee",
"Fermati in superficie, senza schiacciare il fondo. Poi versa piano.": "Stop at the surface, without pressing the grounds. Then pour slowly.",
"Metti il filtro e avvita": "Put in the filter and screw on",
"Il dischetto di carta va nel tappo. Avvita il tappo e appoggia tutto sulla tazza.": "The paper disc goes in the cap. Screw on the cap and stand it all on the cup.",
"Macinatura medio-fine. Livella scuotendo piano.": "Medium-fine grind. Shake gently to level it.",
"Versa 200 g d’acqua": "Pour 200 g of water",
"Bollente, in 10 secondi, bagnando tutto il caffè.": "Boiling, in 10 seconds, wetting all the coffee.",
"Infila lo stantuffo di 1 cm": "Insert the plunger by 1 cm",
"Fa da tappo e il caffè smette di gocciolare. Aspetta 2 minuti.": "It acts as a stopper and the coffee stops dripping. Wait 2 minutes.",
"Fai ruotare, piano": "Swirl, gently",
"Tre giri, tenendo insieme tazza e cilindro. Poi 30 secondi fermo.": "Three turns, holding cup and cylinder together. Then leave it for 30 seconds.",
"Premi lento, 30 secondi": "Press slowly, 30 seconds",
"Con il peso del braccio, sempre uguale. Fermati quando senti il sibilo.": "With the weight of your arm, always the same. Stop when you hear the hiss.",
"Macinato molto grosso, in un barattolo di vetro.": "Ground very coarse, in a glass jar.",
"Aggiungi 500 g d’acqua fredda": "Add 500 g of cold water",
"Mescola piano, finché tutto il caffè è bagnato.": "Stir gently until all the coffee is wet.",
"Copri e metti in frigo": "Cover and put in the fridge",
"Un coperchio o della pellicola.": "A lid or some cling film.",
"Aspetta da 12 a 16 ore": "Wait 12 to 16 hours",
"Una notte. L’acqua si scurisce piano, senza che tu faccia niente.": "One night. The water darkens slowly, without you doing anything.",
"Filtra due volte": "Filter it twice",
"Prima con un colino fine, poi con un filtro di carta: niente polvere nella tazza.": "First through a fine sieve, then through a paper filter: no powder in the cup.",
"Allungalo e bevi": "Dilute it and drink",
"È un concentrato: aggiungi acqua fredda o ghiaccio, a piacere. In frigo dura 3 o 4 giorni.": "It is a concentrate: add cold water or ice to taste. It keeps for 3 or 4 days in the fridge."
};
const traduci=(s,en)=>!en?s:TRAD[s]||(/^Metti \d+ g di caffè$/.test(s)?s.replace(/^Metti (\d+) g di caffè$/,'Put in $1 g of coffee'):s);
// sui browser più vecchi (iOS 15 e prima) manca roundRect: lo si disegna a mano
if(window.CanvasRenderingContext2D&&!CanvasRenderingContext2D.prototype.roundRect)CanvasRenderingContext2D.prototype.roundRect=function(x,y,w,h,r){
  r=Math.min(r||0,w/2,h/2);this.moveTo(x+r,y);this.arcTo(x+w,y,x+w,y+h,r);this.arcTo(x+w,y+h,x,y+h,r);this.arcTo(x,y+h,x,y,r);this.arcTo(x,y,x+w,y,r);this.closePath()};
window.GESTI={
  ha:id=>METODI.some(m=>m.id===id),
  metodi:METODI.map(m=>m.id),
  passi:(id,en)=>METODI.find(m=>m.id===id).p.map(s=>({t:traduci(s.t,en),s:traduci(s.s,en),d:s.d})),
  // disegna il passaggio i al secondo t; ctx è il contesto della tela, larga px punti
  disegna:(ctx,px,id,i,t,o)=>{g=ctx;EN=o&&o.en?1:0;tema(o&&o.chiaro?'chiaro':'scuro');const k=px/W;g.setTransform(k,0,0,k,0,0);g.globalAlpha=1;g.setLineDash([]);g.fillStyle=BG;g.fillRect(0,0,W,H);
    // un errore in un disegno non deve mai chiudere l'app: il testo del passaggio resta leggibile
    g.save();try{METODI.find(m=>m.id===id).p[i].f(t)}catch(x){ROT=0;SW=1;if(window.console)console.warn('gesti',id,i,x)}
    g.restore()}
};
})();
