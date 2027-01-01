/* Cafausica — Caffè nero con stelle: le immagini del rito e quelle del buio.
   Sono scene modellate in tre dimensioni (cartella buio/), in grigi; qui diventano puntini bianchi e neri, come i dipinti dei metodi.
   Ogni immagine è un piccolo file .js che la porta dentro di sé: così anche nell'app iPhone i suoi pixel si possono leggere.
   Espone window.BUIO. */
(function(){
"use strict";
var sin=Math.sin,max=Math.max,min=Math.min;
var liscio=function(a,b,x){x=max(0,min(1,(x-a)/(b-a)));return x*x*(3-2*x);};
var LUME={carbone:1,versa:1,fuoco:.5};           // scene a lume di candela o di fiamma: la luce trema
var CREATURE=["stellato","occhio","peloso","cielo","fumatore","albero","telo"];
var VOLTO="volto",TURNI=CREATURE.length+1;                // il volto viene sempre per ultimo, prima delle stelle
var BATTE=["occhio","occhio1","occhio2","occhio3"];          // l'occhio che si chiude
var ALTEZZA={cielo:.6,telo:.4,albero:.58,stellato:.38,fumatore:.4,volto:.37};                 // che parte tenere quando lo schermo è largo e l'immagine si taglia
var IMM={},prima="";
window.BUIO_FOTO=function(k,d){var o=IMM[k]||(IMM[k]={im:new Image(),ok:false});o.im.onload=function(){o.ok=true;};o.im.src=d;};
function carica(k){var o=IMM[k];if(!o){o=IMM[k]={im:new Image(),ok:false};var s=document.createElement("script");s.async=true;s.onload=function(){s.remove();};s.onerror=function(){s.remove();setTimeout(function(){IMM[k]=null;},4000);};s.src="buio/"+k+".js";document.head.appendChild(s);}return o;}
var tela=null,g=null,W=0,H=0,buf=null;
function pronta(w,h){if(!tela){tela=document.createElement("canvas");g=tela.getContext("2d",{willReadFrequently:true});}
if(tela.width!==w||tela.height!==h||!buf){tela.width=w;tela.height=h;buf=new Float32Array((w+4)*(h+3));}W=w;H=h;g.globalAlpha=1;g.fillStyle="#000";g.fillRect(0,0,w,h);}
// l'immagine riempie il riquadro; fy dice quale altezza tenere al centro quando si taglia, zoom la avvicina appena
function stendi(k,fy,zoom,alfa){var o=carica(k);if(!o||!o.ok)return false;var iw=o.im.naturalWidth,ih=o.im.naturalHeight,s=max(W/iw,H/ih)*zoom,dw=iw*s,dh=ih*s;g.imageSmoothingQuality="high";g.globalAlpha=alfa;g.drawImage(o.im,(W-dw)/2,min(0,max(H-dh,H/2-dh*fy)),dw,dh);g.globalAlpha=1;return true;}
// dai grigi ai puntini, distribuendo l'errore sui vicini (Atkinson)
function punti(ctx,forza){var d=g.getImageData(0,0,W,H),a=d.data,L=W+4,b=buf,x,y,i,p,o,n,e,f=forza/255;
for(y=0,i=0;y<H;y++){p=y*L+1;for(x=0;x<W;x++,i+=4)b[p+x]=a[i]*f;}for(i=H*L;i<b.length;i++)b[i]=0;
for(y=0,i=0;y<H;y++){p=y*L+1;for(x=0;x<W;x++,p++,i+=4){o=b[p];n=o>.5?1:0;e=(o-n)*.125;if(e){b[p+1]+=e;b[p+2]+=e;b[p+L-1]+=e;b[p+L]+=e;b[p+L+1]+=e;b[p+2*L]+=e;}a[i]=a[i+1]=a[i+2]=n*255;a[i+3]=255;}b[y*L]=0;}
ctx.putImageData(d,0,0);}
window.BUIO={
quante:TURNI,
carica:function(l){(l||["tenda","macina","caffe","acqua","fuoco","gira"]).forEach(carica);},
// l'ordine delle apparizioni: ogni volta diverso, e mai la stessa per prima due volte di fila
sogno:function(){var o=CREATURE.slice(),i,j,t;do{for(i=o.length-1;i>0;i--){j=Math.floor(Math.random()*(i+1));t=o[i];o[i]=o[j];o[j]=t;}}while(o[0]===prima);prima=o[0];return o.concat(VOLTO);},
buio:function(){CREATURE.concat(BATTE,[VOLTO,"stelle","carbone","versa","bevi"]).forEach(carica);},
// una scena del rito: w e h in puntini, t in secondi da quando si apre. Torna falso finché l'immagine non c'è.
scena:function(ctx,w,h,k,t,fermo){pronta(w,h);var ok=stendi(k,.5,fermo?1:1+.05*(1-Math.exp(-t/14)),1);punti(ctx,(fermo?1:liscio(0,1.5,t))*(LUME[k]&&!fermo?1+.09*LUME[k]*(sin(t*7.3)*.5+sin(t*11.9+1)*.3+sin(t*3.1)*.4):1));return ok;},
// il buio: che cosa si vede dopo «s» secondi su «tot». z tiene il turno: {i: creatura, da: inizio del turno, via: quando è stata toccata, ord: l'ordine di questa volta}.
// Ogni creatura sale dal nero piano piano; se la si tocca svanisce e presto ne arriva un'altra. Alla fine, le stelle.
attesa:function(ctx,w,h,s,tot,z,fermo){pronta(w,h);var f,k,ok;
if(s>=tot){z.viva=false;stendi("stelle",.42,fermo?1:1+.0025*min(60,s-tot),1);punti(ctx,liscio(.3,6,s-tot));return;}
var D=tot/TURNI;
if((z.via&&s-z.via>1)||s-z.da>D){z.da=z.via?s-2:s;z.i=(z.i+1)%TURNI;z.via=0;}
var u=s-z.da;f=liscio(4,15,u)*(1-liscio(D-9,D-1,u))*(1-liscio(tot-5,tot-1,s));if(z.via)f*=1-liscio(0,.9,s-z.via);
if(f>.004){k=(z.ord||CREATURE.concat(VOLTO))[z.i];var b=u%7.5,zo=fermo?1:1+.0011*min(70,u);if(k==="occhio"&&!fermo&&b>7){var q=(b-7)/.5;k=BATTE[q<.14||q>.86?1:q<.28||q>.7?2:3];}ok=stendi(k,ALTEZZA[k]||.46,zo,1);if(!ok)f=0;}
punti(ctx,f);z.viva=f>.05;}
};
})();
