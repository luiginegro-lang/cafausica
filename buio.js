/* Cafausica — Caffè buio: le immagini del rito e quelle del buio.
   Sono scene modellate in tre dimensioni (cartella buio/), in grigi; qui si muovono appena e diventano puntini bianchi e neri, come i dipinti dei metodi.
   Ogni immagine è un piccolo file .js che la porta dentro di sé: così anche nell'app iPhone i suoi pixel si possono leggere.
   Espone window.BUIO. */
(function(){
"use strict";
var sin=Math.sin,cos=Math.cos,max=Math.max,min=Math.min,abs=Math.abs,floor=Math.floor;
var liscio=function(a,b,x){x=max(0,min(1,(x-a)/(b-a)));return x*x*(3-2*x);};
var LUME={carbone:1,versa:1,fuoco:.5};           // scene a lume di candela o di fiamma: la luce trema
// Nel buio: prima la tazza ferma della copertina, e dal caffè salgono piano le corna; poi il chicco peloso e gli altri, in movimento, ognuno una volta sola; alla fine il volto, bianco e fermo.
var ALTRI=["stellato","occhio","zampe","cielo","fumatore","corridoio","luna","telo"];
var CORNA="corna",TAZZA="corna0",PRIMA="peloso",VOLTO="volto";
var APRE=66,CRESCE=60,CHIUSA=45;                           // secondi della prima e dell'ultima; il resto del tempo si divide fra le altre
var BATTE=["occhio","occhio1","occhio2","occhio3"];          // l'occhio che si chiude
var ALTEZZA={cielo:.6,telo:.4,stellato:.38,fumatore:.4,volto:.37,corna:.5,corna0:.62,zampe:.5,luna:.4,corridoio:.5};                 // che parte tenere quando lo schermo è largo e l'immagine si taglia
var IMM={};
window.BUIO_FOTO=function(k,d){var o=IMM[k]||(IMM[k]={im:new Image(),ok:false});o.im.onload=function(){o.ok=true;};o.im.src=d;};
function carica(k){var o=IMM[k];if(!o){o=IMM[k]={im:new Image(),ok:false};var s=document.createElement("script");s.async=true;s.onload=function(){s.remove();};s.onerror=function(){s.remove();setTimeout(function(){IMM[k]=null;},4000);};s.src="buio/"+k+".js";document.head.appendChild(s);}return o;}
var tela=null,g=null,W=0,H=0,buf=null;
function pronta(w,h){if(!tela){tela=document.createElement("canvas");g=tela.getContext("2d",{willReadFrequently:true});}
if(tela.width!==w||tela.height!==h||!buf){tela.width=w;tela.height=h;buf=new Float32Array((w+4)*(h+3));}W=w;H=h;g.fillStyle="#000";buf.fill(0);}
// l'immagine riempie il riquadro; fy dice quale altezza tenere al centro quando si taglia, ing la avvicina. I suoi grigi restano in memoria.
var BASI=[];
function base(k,fy,ing){var o=carica(k);if(!o||!o.ok)return null;var c=k+"|"+W+"|"+H+"|"+ing,i,b;for(i=0;i<BASI.length;i++)if(BASI[i].c===c){b=BASI.splice(i,1)[0];BASI.push(b);return b;}
var iw=o.im.naturalWidth,ih=o.im.naturalHeight,s=max(W/iw,H/ih)*ing,dw=iw*s,dh=ih*s,x=(W-dw)/2,y=min(0,max(H-dh,H/2-dh*fy));g.imageSmoothingEnabled=k!=="corna2";g.imageSmoothingQuality="high";g.drawImage(o.im,x,y,dw,dh);
var a=g.getImageData(0,0,W,H).data,v=new Uint8Array(W*H);for(i=0;i<v.length;i++)v[i]=a[i*4];g.fillRect(0,0,W,H);
b={c:c,v:v,x:x,y:y,dw:dw,dh:dh};BASI.push(b);if(BASI.length>6)BASI.shift();return b;}
// ===== I MOVIMENTI: piccoli, in larghezze d'immagine (.01 = tre o quattro puntini). Posizioni e raggi in frazioni dell'immagine.
// ruota: gira avanti e indietro · onda: pelo, stoffa, acqua · fumo: sale tremando · porta: sposta · chioma: oscilla di più in alto · fiamma: trema in fretta · cade: polvere e caffè che scendono · luci: stelle che pulsano · respiro: si gonfia
var onda=function(x,y,rx,ry,amp,f,v,o){return{m:"onda",x:x,y:y,rx:rx,ry:ry,a:amp,f:f,v:v,o:o||.3};},ruota=function(x,y,r,a,v){return{m:"ruota",x:x,y:y,rx:r,ry:0,a:a,v:v};},respiro=function(x,y,rx,ry,a,v){return{m:"respiro",x:x,y:y,rx:rx,ry:ry,a:a,v:v};},porta=function(x,y,rx,ry,a,b,v){return{m:"porta",x:x,y:y,rx:rx,ry:ry,a:a,b:b,v:v};},fiamma=function(x,y,rx,ry,a){return{m:"fiamma",x:x,y:y,rx:rx,ry:ry,a:a};},cade=function(x,y,rx,ry,v){return{m:"cade",x:x,y:y,rx:rx,ry:ry,v:v};},fumo=function(x,y,rx,ry,a){return{m:"fumo",x:x,y:y,rx:rx,ry:ry,a:a};};
var tende=function(y,ry,a){return[onda(.1,y,.3,ry,a,9,.55,0),onda(.9,y,.3,ry,a,9,.5,0)];};
var MOTI={
peloso:[respiro(.49,.54,.42,.34,.02,1.05),onda(.48,.55,.29,.20,.010,34,1.9,.5)],
stellato:[ruota(.5,.39,.19,.34,.42)].concat(tende(.45,.5,.012),[onda(.5,.66,.2,.14,.006,14,.9,0)]),
occhio:[{m:"sguardo",x:.5,y:.49,rx:.27,ry:.15,a:.03}],
cielo:[porta(.45,.62,.5,.2,.004,.011,.8),onda(.5,.86,.9,.16,.017,46,1.5,.15),{m:"luci",x:.5,y:.2,rx:1,ry:.42,a:.75}],
fumatore:[fumo(.5,.40,.3,.27,.03)].concat(tende(.4,.4,.01)),
telo:[porta(.5,.5,.34,.36,.004,.014,.9),onda(.5,.58,.26,.24,.010,16,1.3,.2)].concat(tende(.35,.3,.007)),
tenda:[ruota(.47,.49,.115,.34,.35)].concat(tende(.15,.42,.014)),
corna:[onda(.47,.605,.19,.028,.003,60,2.6,.9),{m:"chioma",x:.49,y:.36,rx:.9,ry:.4,b:.60,a:.006,v:.45}],
zampe:[porta(.5,.43,.42,.17,.004,.007,1.3),onda(.5,.62,.36,.14,.011,26,1.8,.4)].concat(tende(.15,.3,.010)),
corridoio:[onda(.06,.45,.36,.6,.010,5,.6,0),onda(.94,.45,.36,.6,.010,5,.55,0),onda(.5,.85,.5,.2,.006,30,1.2,.3)],
luna:[ruota(.5,.34,.30,.30,.3),onda(.5,.86,.9,.26,.007,20,.9,.5)],
stelle:[ruota(.5,.45,.95,.05,.2),{m:"luci",x:.5,y:.5,rx:2,ry:2,a:.6}],
macina:[{m:"brulica",x:.47,y:.345,rx:.22,ry:.085,a:.012}],
caffe:[cade(.46,.13,.11,.27,.5)],
coperchio:[porta(.45,.32,.31,.155,.002,.014,1.2)],
acqua:[ruota(.46,.45,.24,.20,.5),onda(.46,.45,.26,.13,.004,30,1.6,.4)],
fuoco:[fiamma(.47,.81,.17,.075,.02)],
gira:[ruota(.5,.47,.95,.055,.55)],
carbone:[fiamma(.14,.21,.10,.11,.014),cade(.53,.345,.055,.06,.24),onda(.78,.27,.34,.12,.010,30,1.6,.5)],
versa:[fiamma(.155,.265,.10,.11,.014),onda(.51,.43,.05,.16,.004,26,5,0)],
bevi:[onda(.34,.34,.2,.085,.010,7,.8,.2),onda(.46,.69,.38,.09,.009,30,1.6,.5),porta(.52,.465,.16,.035,.003,.004,1)],
fondo:[ruota(.477,.53,.115,.22,.4)]
};
MOTI.occhio1=MOTI.occhio2=MOTI.occhio3=[];
var P=8,GX=0,GY=0,DX=null,DY=null,DF=null,DL=null;
var caso=function(n){n=sin(n*127.1+3.7)*43758.5453;return n-floor(n);};
function campo(k,b,t,zoom){var nx=Math.ceil(W/P)+2,ny=Math.ceil(H/P)+2,M=MOTI[k]||[],i,j,q,n=0,u,v,X,Y,c,d,r,w,dx,dy,fl,lu,as=b.dh/b.dw,ht;
if(nx!==GX||ny!==GY||!DX){GX=nx;GY=ny;DX=new Float32Array(nx*ny);DY=new Float32Array(nx*ny);DF=new Float32Array(nx*ny);DL=new Float32Array(nx*ny);}
var st=floor(t/2.3),sf=liscio(0,.09,t/2.3-st),sx=(caso(st)*2-1)*(1-sf)+(caso(st+1)*2-1)*sf,sy=(caso(st+50)*2-1)*(1-sf)+(caso(st+51)*2-1)*sf;
for(j=0;j<ny;j++)for(i=0;i<nx;i++,n++){X=i*P;Y=j*P;u=(X-b.x)/b.dw;v=(Y-b.y)/b.dh;dx=dy=fl=0;lu=1;
for(q=0;q<M.length;q++){c=M[q];
if(c.m==="ruota"){X=u-c.x;Y=(v-c.y)*as;r=Math.sqrt(X*X+Y*Y)/c.rx;if(r<1){w=c.a*sin(t*c.v)*(1-liscio(.72,1,r));dx+=Y*sin(w)+X*(cos(w)-1);dy+=-X*sin(w)+Y*(cos(w)-1);}continue;}
X=(u-c.x)/c.rx;Y=(v-c.y)/c.ry;r=Math.sqrt(X*X+Y*Y);
if(r>=1)continue;w=1-liscio(.55,1,r);
if(c.m==="onda"){d=sin(v*c.f-t*c.v+2.2*sin(u*7+t*.31))+.5*sin(u*c.f*.8+t*c.v*.7);dx+=c.a*w*d;dy+=c.a*c.o*w*sin(u*c.f*1.1-t*c.v*1.2+v*9);}
else if(c.m==="respiro"){d=-c.a*w*sin(t*c.v);dx+=(u-c.x)*d;dy+=(v-c.y)*as*d;}
else if(c.m==="porta"){dx-=c.a*w*sin(t*c.v*.7+1);dy-=c.b*w*sin(t*c.v);}
else if(c.m==="fiamma"){ht=liscio(1,-1,Y);dx+=c.a*w*ht*(sin(t*6.1+v*30)+.6*sin(t*9.7+v*50));dy+=c.a*w*.9*ht*(sin(t*4.3)+.5*sin(t*11.3));}
else if(c.m==="fumo"){ht=.35+.65*liscio(.7,-1,Y);dx+=c.a*w*ht*(sin(v*17+t*1.5)+.6*sin(v*31+t*2.3+u*6));dy+=c.a*.5*w*ht*sin(u*19-t*1.2);}
else if(c.m==="chioma"){ht=max(0,(c.b-v)/.4);dx+=c.a*w*ht*(sin(t*c.v)+.45*sin(t*c.v*2.3+u*8+v*5));dy+=c.a*.25*w*ht*sin(t*c.v*1.7+u*11);}
else if(c.m==="sguardo"){dx-=c.a*w*sx;dy-=c.a*.5*w*sy;}
else if(c.m==="brulica"){dx+=c.a*w*sin(t*2.1+caso(floor(u*14)+floor(v*26)*31)*6.3);dy+=c.a*w*sin(t*2.7+caso(floor(u*14)*7+floor(v*26)*13)*6.3);}
else if(c.m==="cade")fl=max(fl,w*c.v);
else if(c.m==="luci")lu*=1-c.a*w*(.5+.5*sin(t*(1+2*caso(n))+caso(n+9)*6.3));}
if(zoom!==1){dx+=(u-.5)*(1/zoom-1);dy+=(v-.48)*as*(1/zoom-1);}
DX[n]=dx*b.dw;DY[n]=dy*b.dw;DF[n]=fl*b.dw;DL[n]=lu;}}
// dai grigi fermi ai grigi spostati, in buf
function muovi(b,f){var v=b.v,L=W+4,x,y,i,j,n,fx,fy,a0,a1,b0,b1,l0,l1,f0,f1,sx,sy,ix,iy,p,o,gg,fa=f/255,T=muovi.t,pa=T*1.25-floor(T*1.25),pb=(pa+.5)%1,wa=1-abs(pa*2-1);
function leggi(sx,sy){if(sx<0)sx=0;else if(sx>W-1.001)sx=W-1.001;if(sy<0)sy=0;else if(sy>H-1.001)sy=H-1.001;ix=sx|0;iy=sy|0;sx-=ix;sy-=iy;p=iy*W+ix;return(v[p]*(1-sx)+v[p+1]*sx)*(1-sy)+(v[p+W]*(1-sx)+v[p+W+1]*sx)*sy;}
for(y=0;y<H;y++){j=(y/P)|0;fy=(y-j*P)/P;for(x=0;x<W;x+=P){i=x/P;n=j*GX+i;a0=DX[n]*(1-fy)+DX[n+GX]*fy;a1=DX[n+1]*(1-fy)+DX[n+GX+1]*fy;b0=DY[n]*(1-fy)+DY[n+GX]*fy;b1=DY[n+1]*(1-fy)+DY[n+GX+1]*fy;f0=DF[n]*(1-fy)+DF[n+GX]*fy;f1=DF[n+1]*(1-fy)+DF[n+GX+1]*fy;l0=DL[n]*(1-fy)+DL[n+GX]*fy;l1=DL[n+1]*(1-fy)+DL[n+GX+1]*fy;
var e=min(P,W-x);o=y*L+1+x;for(i=0;i<e;i++){fx=i/P;sx=x+i+a0+(a1-a0)*fx;sy=y+b0+(b1-b0)*fx;gg=f0+(f1-f0)*fx;
buf[o+i]=(gg>.5?leggi(sx,sy-(pa-.5)*gg*.8)*wa+leggi(sx,sy-(pb-.5)*gg*.8)*(1-wa):leggi(sx,sy))*(l0+(l1-l0)*fx)*fa;}}}}
// mette l'immagine k al suo istante t. Torna falso finché non c'è.
// Le corna crescono davvero: corna0 è la tazza sola, corna1 le corna intere, corna2 dice quando arriva ogni punto (0 = non è corno). c va da 0 a 1.
var COR=null;
function corna(fy,ing,c){var a=base("corna0",fy,ing),b=base("corna1",fy,ing),m=base("corna2",fy,ing),i,n,v,q,o;if(!a||!b||!m)return null;n=a.v.length;if(!COR||COR.v.length!==n)COR={v:new Uint8Array(n)};COR.x=a.x;COR.y=a.y;COR.dw=a.dw;COR.dh=a.dh;v=COR.v;c*=1.07;
for(i=0;i<n;i++){q=m.v[i];o=q?(c-q/255)*30:c;v[i]=a.v[i]+(b.v[i]-a.v[i])*(o<0?0:o>1?1:o);}return COR;}
function stendi(k,fy,zoom,ing,t,f,c){var b=k===CORNA?corna(fy,ing,c):base(k,fy,ing);if(!b)return false;if(f<=.004)return true;muovi.t=t;campo(k,b,t,zoom);muovi(b,f);return true;}
var quadro=null;
// dai grigi ai puntini, distribuendo l'errore sui vicini (Atkinson)
function punti(ctx){if(!quadro||quadro.width!==W||quadro.height!==H)quadro=ctx.createImageData(W,H);var d=quadro,a=d.data,L=W+4,b=buf,x,y,i,p,o,n,e;for(i=H*L;i<b.length;i++)b[i]=0;
for(y=0,i=0;y<H;y++){p=y*L+1;for(x=0;x<W;x++,p++,i+=4){o=b[p];n=o>.5?1:0;e=(o-n)*.125;if(e){b[p+1]+=e;b[p+2]+=e;b[p+L-1]+=e;b[p+L]+=e;b[p+L+1]+=e;b[p+2*L]+=e;}a[i]=a[i+1]=a[i+2]=n*255;a[i+3]=255;}b[y*L]=0;}
ctx.putImageData(d,0,0);}
function mischia(l,no){var o=l.slice(),i,j,t;do{for(i=o.length-1;i>0;i--){j=floor(Math.random()*(i+1));t=o[i];o[i]=o[j];o[j]=t;}}while(o[0]===no);return o;}
window.BUIO={
carica:function(l){(l||["corna0","macina","acqua","caffe","coperchio","fuoco","gira"]).forEach(carica);},
// l'ordine delle apparizioni: cambia ogni volta, ma nessuna torna
sogno:function(){return[CORNA,PRIMA].concat(mischia(ALTRI,""));},
buio:function(){["corna0","corna1","corna2",PRIMA].concat(ALTRI,BATTE,[VOLTO,"stelle","carbone","versa","bevi","tenda","fondo"]).forEach(carica);},
// una scena del rito: w e h in puntini, t in secondi da quando si apre. Torna falso finché l'immagine non c'è. La copertina sta ferma e c'è subito.
scena:function(ctx,w,h,k,t,fermo){pronta(w,h);if(k===TAZZA)fermo=true;var ok=stendi(k,ALTEZZA[k]||.5,fermo?1:1+.04*(1-Math.exp(-t/14)),1,fermo?0:t,fermo?1:liscio(-.3,.5,t)*(LUME[k]?1+.09*LUME[k]*(sin(t*7.3)*.5+sin(t*11.9+1)*.3+sin(t*3.1)*.4):1));punti(ctx);return ok;},
// il buio mentre il caffè scende: che cosa si vede dopo «s» secondi su «tot».
// z tiene il turno: {i: quale, da: da quando, via: quando è stata toccata, ord: l'ordine di questa volta, fin: da quando c'è il volto}. Con z.ora il volto arriva prima; arriva prima anche se, a forza di toccare, le altre sono finite.
attesa:function(ctx,w,h,s,tot,z,fermo){pronta(w,h);var u,f,k,b,q,n=z.ord.length,D;
if(!z.dur)z.dur=APRE;
if(!z.fin&&(s>=tot-CHIUSA||z.ora))z.fin=s;
if(!z.fin&&((z.via&&s-z.via>.4)||s-z.da>z.dur)){if(z.i>=n-1)z.fin=s;else{z.i++;z.da=s;z.via=0;z.dur=(tot-CHIUSA-s)/(n-z.i);}}
if(z.fin&&s-z.fin>=.5){z.k=VOLTO;stendi(VOLTO,ALTEZZA.volto,1,1,0,liscio(0,3.5,s-z.fin-.5));punti(ctx);return;}
u=s-z.da;k=z.k=z.ord[z.i];D=z.dur;q=k===CORNA;f=(q?1:liscio(-.15,1,u))*(1-liscio(D-1.1,D-.05,u));if(z.via)f*=1-liscio(0,.36,s-z.via);if(z.fin)f*=1-liscio(0,.45,s-z.fin);
if(k==="occhio"&&!fermo){b=u%6.5;if(b>6){b=(b-6)/.5;k=BATTE[b<.14||b>.86?1:b<.28||b>.7?2:3];}}
if(!stendi(k,ALTEZZA[z.k]||.46,fermo||q?1:1+.0016*u,q?min(1,H/W/1.78)*(W>H?.94:1):1,fermo?0:u,f,fermo?1:u<3?0:min(1,.09+.9*(u-3)/(CRESCE-3)))&&!z.via)z.da=s;
punti(ctx);},
// il buio del sorso: solo stelle, basse
cielo:function(ctx,w,h,s,fermo){pronta(w,h);stendi("stelle",.42,fermo?1:1+.0015*min(120,s),1,fermo?0:s,.62*liscio(0,5,s));punti(ctx);}
};
})();
