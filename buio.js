/* Cafausica — Caffè buio: le immagini del rito e quelle del buio.
   Sono scene modellate in tre dimensioni (cartella buio/), in grigi; qui diventano puntini bianchi e neri, come i dipinti dei metodi.
   Il disegno non si deforma mai: i puntini si calcolano una volta e restano quelli. Si muove solo la distanza (piano, avanti o indietro)
   e, dentro qualche scena, una cosa sola che gira o cade davvero.
   Ogni immagine è un piccolo file .js che la porta dentro di sé: così anche nell'app iPhone i suoi pixel si possono leggere.
   Espone window.BUIO. */
(function(){
"use strict";
var max=Math.max,min=Math.min,floor=Math.floor;
var liscio=function(a,b,x){x=max(0,min(1,(x-a)/(b-a)));return x*x*(3-2*x);};
// La copertina è il caffè con le corna al completo, fermo. Nel buio la tazza torna liscia e le corna ricrescono; poi il chicco peloso e gli altri, ognuno una volta sola;
// verso la fine una stella piccola che si accende fino a cancellare la scena, un occhio che si volta, e per ultimo il ritratto, fermo.
var ALTRI=["presenza","zampe","cielo","fumatore","luna","telo"],ULTIMI=["stella","occhio"];
var CORNA="corna",TAZZA="corna1",PRIMA="peloso",VOLTO="volto";
var APRE=66,CRESCE=60,CHIUSA=45;                           // secondi della prima e dell'ultima; il resto del tempo si divide fra le altre
var ALTEZZA={cielo:.6,telo:.4,fumatore:.4,volto:.37,corna:.5,corna1:.5,zampe:.5,luna:.4,presenza:.42,stella:.45};                 // che parte tenere quando lo schermo è largo e l'immagine si taglia
// la stella che gira: sta in un'immagine sua, appoggiata sulla scena senza stella. x, y il centro e l il lato, in frazioni della larghezza e dell'altezza
var GIRA={luna:{s:"astro",x:.5058,y:.3725,l:.5,v:-.09}};
// pose modellate una per una, in un foglio di c colonne: un occhio solo fra quelli del macinino fa il giro; il lenzuolo è stoffa vera, mossa dall'aria e da dentro; il grande occhio guarda a destra e piano si volta verso chi guarda.
// q(t) dice quale posa; senza posa resta l'immagine ferma.
var POSE={
macina:{s:"sguardo",x:.43833,y:.36533,w:.08333,h:.06933,c:21,r:1,q:function(t){t=t%7-3.2;return t<0||t>=2.2?-1:1+min(19,floor(t/2.2*20));}},
telo:{s:"panno",x:0.29500,y:0.28304,w:0.41000,h:0.51453,c:8,r:6,q:function(t){return floor(t*12)%48;}},
occhio:{s:"volta",x:0.14500,y:0.35239,w:0.71000,h:0.26523,c:6,r:6,q:function(t){return Math.round(30*(1-liscio(2.5,9.5,t)));}}};
var IMM={};
window.BUIO_FOTO=function(k,d){var o=IMM[k]||(IMM[k]={im:new Image(),ok:false});o.im.onload=function(){o.ok=true;};o.im.src=d;};
function carica(k){var o=IMM[k];if(!o){o=IMM[k]={im:new Image(),ok:false};var s=document.createElement("script");s.async=true;s.onload=function(){s.remove();};s.onerror=function(){s.remove();setTimeout(function(){IMM[k]=null;},4000);};s.src="buio/"+k+".js";document.head.appendChild(s);}return o;}
var tela=null,g=null,piccola=null,pg=null,quadro=null,W=0,H=0;
function pronta(w,h){if(!tela){tela=document.createElement("canvas");g=tela.getContext("2d",{willReadFrequently:true});piccola=document.createElement("canvas");pg=piccola.getContext("2d");}
if(W!==w||H!==h){tela.width=piccola.width=w;tela.height=piccola.height=h;W=w;H=h;FERME.length=0;quadro=pg.createImageData(w,h);for(var i=3;i<quadro.data.length;i+=4)quadro.data[i]=255;}}
// dai grigi ai puntini, distribuendo l'errore sui vicini (Atkinson). Fino alla riga «fino».
function punti(v,fino,prima){var L=W+4,b=new Float32Array(L*(H+3)),d=new Uint8Array(W*H),x,y,p,i,o,n,e;for(y=0,i=0;y<fino;y++){p=y*L+1;for(x=0;x<W;x++,p++,i++){o=b[p]+v[i]/255;n=o>.5||prima&&prima[i]?1:0;e=max(-1,o-n)*.125;if(e){b[p+1]+=e;b[p+2]+=e;b[p+L-1]+=e;b[p+L]+=e;b[p+L+1]+=e;b[p+2*L]+=e;}d[i]=n;}b[y*L+L]=0;}return d;}
// un'immagine ferma: riempie il riquadro; fy dice quale altezza tenere al centro quando si taglia, ing la avvicina. v i grigi, d i puntini: una volta sola.
var FERME=[];
function ferma(k,fy,ing,soloGrigi){var o=carica(k);if(!o||!o.ok)return null;var c=k+"|"+ing+"|"+fy,i,b;for(i=0;i<FERME.length;i++)if(FERME[i].c===c){b=FERME.splice(i,1)[0];FERME.push(b);return b;}
var iw=o.im.naturalWidth,ih=o.im.naturalHeight,s=max(W/iw,H/ih)*ing,dw=iw*s,dh=ih*s,x=(W-dw)/2,y=min(0,max(H-dh,H/2-dh*fy));g.fillStyle="#000";g.fillRect(0,0,W,H);g.imageSmoothingEnabled=!soloGrigi;g.imageSmoothingQuality="high";g.drawImage(o.im,x,y,dw,dh);
var a=g.getImageData(0,0,W,H).data,v=new Uint8Array(W*H);for(i=0;i<v.length;i++)v[i]=a[i*4];
b={c:c,v:v,d:soloGrigi?null:punti(v,H),x:x,y:y,dw:dw,dh:dh};FERME.push(b);if(FERME.length>7)FERME.shift();return b;}
// cambia solo un riquadro: dove i grigi sono rimasti quelli, restano anche i puntini di prima
function ritocca(b,x0,y0,x1,y1,grigi){x0=max(0,floor(x0));y0=max(0,floor(y0));x1=min(W,Math.ceil(x1));y1=min(H,Math.ceil(y1));if(x1<=x0||y1<=y0)return b.d;
var v=b.v.slice(),d,o=b.d.slice(),x,y,i;grigi(v,x0,y0,x1,y1);d=punti(v,y1);for(y=y0;y<y1;y++)for(x=x0,i=y*W+x0;x<x1;x++,i++)if(Math.abs(v[i]-b.v[i])>9)o[i]=d[i];return o;}
function daTela(b,x0,y0,x1,y1,disegna){return ritocca(b,x0,y0,x1,y1,function(v,x0,y0,x1,y1){var w=x1-x0,a,x,y,i;g.putImageData(grigioInTela(b,x0,y0,w,y1-y0),x0,y0);g.imageSmoothingEnabled=true;disegna();a=g.getImageData(x0,y0,w,y1-y0).data;for(y=y0,i=0;y<y1;y++)for(x=x0;x<x1;x++,i+=4)v[y*W+x]=a[i];});}
function grigioInTela(b,x0,y0,w,h){var q=g.createImageData(w,h),a=q.data,x,y,i=0;for(y=0;y<h;y++)for(x=0;x<w;x++,i+=4){a[i]=a[i+1]=a[i+2]=b.v[(y+y0)*W+x+x0];a[i+3]=255;}return q;}
// La stella: stella0 è la stanza quasi al buio, stella1 la stessa stanza vista con la sua luce. p da 0 a 1: la luce cresce finché tutto è bianco. Un puntino acceso non si spegne più.
var STE={p:-1};
function stella(fy,p){var a=ferma("stella0",fy,1),b=ferma("stella1",fy,1),i,x,y,X,Y,r,R,h,I,k,v,q;if(!a||!b)return null;q=floor(p*80)/80;if(STE.a!==a||q<STE.p||STE.p<0){STE={a:a,p:-1,d:null,G:new Float32Array(W*H)};R=a.dw;for(y=0,i=0;y<H;y++)for(x=0;x<W;x++,i++){X=(x-a.x)/R-.5;Y=(y-a.y-.4545*a.dh)/R;r=Math.sqrt(X*X+Y*Y);h=Math.pow(Math.abs(Math.cos(4*Math.atan2(Y,X)+.55)),26);STE.G[i]=.0011/(r*r+.0011)+.9*h*.008/(r*r*1.6+.008)*Math.exp(-r*1.2);}}
if(q===STE.p)return STE.d;STE.p=q;if(q<=0)return STE.d=a.d;I=(Math.exp(5.4*q)-1)/16;k=min(1,q*2.2);v=new Uint8Array(W*H);for(i=0;i<v.length;i++){x=a.v[i]*(1-.55*k)+255*((b.v[i]/255*.9+.02)*min(6,I*.62)+STE.G[i]*I*1.9+max(0,q-.78)*6);v[i]=x>255?255:x;}
return STE.d=punti(v,H,STE.d);}
// i puntini della scena k al suo istante t
function disegno(k,fy,t,fermo,D){var b,q,o,cx,cy,l,m,f;
if(k==="stella")return stella(fy,fermo?.35:min(1,max(0,t/D-.1)/.72));
b=ferma(k,fy,k===TAZZA?min(1,H/W/1.78)*(W>H?.94:1):1);if(!b)return null;
if((q=GIRA[k])){o=carica(q.s);if(!o||!o.ok)return null;cx=b.x+q.x*b.dw;cy=b.y+q.y*b.dh;l=q.l*b.dw;return daTela(b,cx-l/2,cy-l/2,cx+l/2,cy+l/2,function(){g.save();g.translate(cx,cy);g.rotate(fermo?0:t*q.v);g.drawImage(o.im,-l/2,-l/2,l,l);g.restore();});}
if(fermo)return b.d;
if((q=POSE[k])){o=carica(q.s);if(!o||!o.ok)return k==="macina"?b.d:null;f=q.q(t);if(f<0)return b.d;if(b.posa===f)return b.dp;l=o.im.naturalWidth/q.c;m=o.im.naturalHeight/q.r;cx=b.x+q.x*b.dw;cy=b.y+q.y*b.dh;b.posa=f;
return b.dp=daTela(b,cx,cy,cx+q.w*b.dw,cy+q.h*b.dh,function(){/* due pixel in dentro: niente bordo della posa accanto */var w=q.w*b.dw,h=q.h*b.dh,i=w/l*2;g.drawImage(o.im,f%q.c*l+2,floor(f/q.c)*m+2,l-4,m-4,cx+i,cy+i,w-2*i,h-2*i);});}
if(k==="caffe"){cx=b.x+.46*b.dw;cy=b.y+.13*b.dh;return ritocca(b,cx-.11*b.dw,cy-.27*b.dh,cx+.11*b.dw,cy+.27*b.dh,function(v,x0,y0,x1,y1){var x,y,X,Y,r,w,z,a=t*1.25-floor(t*1.25),c=(a+.5)%1,p=1-Math.abs(a*2-1),L=function(x,y){y=max(0,min(H-1.01,y));var j=floor(y),u=y-j,i=j*W+x;return b.v[i]*(1-u)+b.v[i+W]*u;};
for(y=y0;y<y1;y++)for(x=x0;x<x1;x++){X=(x-cx)/(.11*b.dw);Y=(y-cy)/(.27*b.dh);r=Math.sqrt(X*X+Y*Y);if(r>=1)continue;w=(1-liscio(.55,1,r))*.5*b.dw;if(w<.5)continue;z=w*.8;v[y*W+x]=L(x,y-(a-.5)*z)*p+L(x,y-(c-.5)*z)*(1-p);}});}
return b.d;}
// Le corna crescono davvero: corna0 è la tazza sola, corna1 le corna intere, corna2 dice quando arriva ogni punto (0 = non è corno). c va da 0 a 1. I puntini già arrivati non si muovono più.
function corna(fy,ing,c){var a=ferma("corna0",fy,ing),b=ferma("corna1",fy,ing),m=ferma("corna2",fy,ing,true),i,q,o,d;if(!a||!b||!m)return null;d=new Uint8Array(a.d.length);c*=1.07;for(i=0;i<d.length;i++){q=m.v[i];o=q?(c-q/255)*30:c;d[i]=o>CASO[i&65535]?b.d[i]:a.d[i];}return d;}
// quando un'immagine arriva o se ne va, i puntini si accendono e si spengono uno a uno
var CASO=new Float32Array(65536);(function(){for(var i=0;i<65536;i++)CASO[i]=.002+.996*Math.random();})();
var ULT=null;
function mostra(c,d,f,zoom){var x=c.getContext("2d"),K=c.width/W,a=quadro.data,i,j,n,z="scale("+zoom.toFixed(5)+")";if(c.style.transform!==z)c.style.transform=z;
if(d&&f>=1&&ULT&&ULT.d===d&&ULT.c===c&&ULT.n===c.width)return;ULT=f>=1?{d:d,c:c,n:c.width}:null;
for(i=0,j=0;i<W*H;i++,j+=4){n=d&&d[i]&&(f>=1||f>CASO[(i*7919+(i>>8))&65535])?255:0;a[j]=a[j+1]=a[j+2]=n;}
pg.putImageData(quadro,0,0);x.imageSmoothingEnabled=false;x.drawImage(piccola,0,0,W*K,H*K);}
function mischia(l){var o=l.slice(),i,j,t;for(i=o.length-1;i>0;i--){j=floor(Math.random()*(i+1));t=o[i];o[i]=o[j];o[j]=t;}return o;}
var VICINO=.1;                                              // quanto ci si avvicina, o ci si allontana, in un'apparizione
window.BUIO={
carica:function(l){(l||["corna1","macina","sguardo","acqua","caffe","coperchio","fuoco","gira"]).forEach(carica);},
// l'ordine delle apparizioni: cambia ogni volta, ma nessuna torna
sogno:function(){return[CORNA,PRIMA].concat(mischia(ALTRI),ULTIMI);},
buio:function(){["corna0","corna1","corna2",PRIMA].concat(ALTRI,["stella0","stella1","occhio","volta","panno","astro",VOLTO,"carbone","versa","bevi","tenda","fondo"]).forEach(carica);},
// una scena del rito sulla tela c: w e h in puntini, t in secondi da quando si apre. Torna falso finché l'immagine non c'è. La copertina sta ferma e c'è subito.
scena:function(c,w,h,k,t,fermo){pronta(w,h);if(k===TAZZA)fermo=true;var d=disegno(k,ALTEZZA[k]||.5,t,fermo);mostra(c,d,fermo?1:liscio(-.3,.5,t),fermo?1:1+.07*(1-Math.exp(-t/16)));return!!d;},
// il buio mentre il caffè scende: che cosa si vede dopo «s» secondi su «tot».
// z tiene il turno: {i: quale, da: da quando, via: quando è stata toccata, verso: 1 avanti, -1 indietro, ord: l'ordine di questa volta, fin: da quando c'è il volto}. Con z.ora il volto arriva prima; arriva prima anche se, a forza di toccare, le altre sono finite.
attesa:function(c,w,h,s,tot,z,fermo){pronta(w,h);var u,f,k,q,n=z.ord.length,D,d,C;
if(!z.dur)z.dur=APRE;
if(!z.fin&&(s>=tot-CHIUSA||z.ora)){z.fin=s;z.via=0;}
if(z.fin&&z.via&&z.verso<0&&!z.ora&&s<tot-CHIUSA-2){if(s-z.via<=.4){mostra(c,ferma(VOLTO,ALTEZZA.volto,1).d,1-liscio(0,.36,s-z.via),1);return;}z.fin=0;z.da=s;z.via=0;z.visto=1;z.dur=max(6,(tot-CHIUSA-s)/(n-z.i));}
if(!z.fin&&((z.via&&s-z.via>.4)||s-z.da>z.dur)){if(z.via&&z.verso<0){z.i=max(0,z.i-1);}else if(z.i>=n-1)z.fin=s;else z.i++;
z.visto=z.via&&z.verso<0;z.da=s;z.via=0;if(!z.fin)z.dur=(tot-CHIUSA-s)/(n-z.i);}
if(z.fin&&s-z.fin>=.5){z.k=VOLTO;d=ferma(VOLTO,ALTEZZA.volto,1);mostra(c,d&&d.d,liscio(0,3.5,s-z.fin-.5),1);return;}
u=s-z.da;k=z.k=z.ord[z.i];D=z.dur;q=k===CORNA;f=(q&&!z.visto?1:liscio(-.15,1,u))*(1-liscio(D-1.1,D-.05,u));if(z.via)f*=1-liscio(0,.36,s-z.via);if(z.fin)f*=1-liscio(0,.45,s-z.fin);
C=fermo||z.visto?1:u<3?0:min(1,.09+.9*(u-3)/(CRESCE-3));
d=q?corna(ALTEZZA.corna,min(1,H/W/1.78)*(W>H?.94:1),C):disegno(k,ALTEZZA[k]||.46,u,fermo,D);
if(!d&&!z.via)z.da=s;
mostra(c,d,f,fermo||k==="stella"?1:z.i%2&&k!=="occhio"?1+VICINO*(1-min(1,u/D)):1+VICINO*(q?.5:1)*min(1,u/D));}
};
})();
