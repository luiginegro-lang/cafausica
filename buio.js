/* Cafausica — Caffè buio: le immagini del rito e quelle del buio.
   Sono scene modellate in tre dimensioni (cartella buio/), in grigi; qui diventano puntini bianchi e neri, come i dipinti dei metodi.
   Ogni immagine riempie lo schermo senza che se ne perda il soggetto, e si muove da subito: il movimento è modellato, posa per posa, dentro la scena
   (il pelo al vento, la stoffa, l'acqua, le tende); il disegno non si stira mai.
   Ogni immagine è un piccolo file .js che la porta dentro di sé: così anche nell'app iPhone i suoi pixel si possono leggere.
   Espone window.BUIO. */
(function(){
"use strict";
var max=Math.max,min=Math.min,floor=Math.floor,sin=Math.sin;
var liscio=function(a,b,x){x=max(0,min(1,(x-a)/(b-a)));return x*x*(3-2*x);};
// La copertina è il caffè con le corna al completo. Nel buio la tazza torna liscia e le corna ricrescono; poi il chicco peloso e gli altri, ognuno una volta sola:
// i due fantasmi stanno lontani fra loro, e così il chicco e la presenza dietro le tende;
// verso la fine una stella piccola che si accende fino a cancellare la scena, due occhi in una lampada, e per ultima una figura ferma fra le tende, sotto una luce che non tiene.
var NEONE="corridoio";
var FANTASMI=["fumatore","telo"],ALTRI=["occhio","zampe"],ULTIMI=["presenza"],FINE="stella";
var CORNA="corna",TAZZA="corna1",PRIMA="peloso",VOLTO=NEONE;
var APRE=64,SOLA=.3,CRESCE=52,CHIUSA=45;                           // secondi della prima e dell'ultima; il resto del tempo si divide fra le altre
// I fogli di pose: c colonne, r righe, n pose, f pose al secondo in un giro che si richiude. Con p(t,durata) la posa la dice la scena.
var giro=function(n,f){return{c:n===20?5:n===48?8:6,r:n===48?6:4,n:n,f:f};};
var FOGLI={presenza:giro(24,4.6),peloso:giro(24,5),zampe:giro(24,5),fumatore:giro(24,5),telo:giro(48,7),stella0:giro(24,4.6),stella1:giro(24,4.6),corridoio:{c:4,r:4,n:16,f:2.7},
acqua:giro(24,4.6),caffe:giro(24,12.2),fuoco:giro(20,12.2),carbone:giro(24,10),versa:giro(24,10),bevi:giro(24,4.6),tenda:giro(24,4.6),fondo:giro(24,4.6),
gira:{c:6,r:4,n:24,p:function(t){return 23*(.5+.5*sin(t*1.05));}},                                   // la cuccumella dondola intera, rigida, avanti e indietro
coperchio:{c:5,r:4,n:20,p:function(t){t%=8.4;return 19*(t<5?liscio(-.5,3.2,t):1-liscio(5,8.2,t));}}}; // scende, si posa, risale
// i pezzi che si muovono dentro un'immagine per il resto ferma: x, y, w, h in frazioni dell'immagine; p dice la posa, -1 nessuna
var occhio=function(s,x,y,w,h,da){return{s:s,x:x,y:y,w:w,h:h,c:21,r:1,n:21,p:function(t){t=t%9.6-da;return t<0||t>=2.1?-1:1+min(19,floor(t/2.1*20));}};};
var PEZZI={macina:[occhio("sguardo",.43833,.36533,.08333,.06933,0.0),
occhio("sguardo2",0.31833,0.36400,0.08000,0.06533,2.4),
occhio("sguardo3",0.56833,0.34800,0.08000,0.06533,4.8),
occhio("sguardo4",0.36667,0.27467,0.08167,0.06533,7.2)],corna1:[{s:"onda",x:0.17167,y:0.54120,w:0.63667,h:0.12828,c:4,r:6,n:24,f:4.6}]};
var IMM={},TURNO=[];
window.BUIO_FOTO=function(k,d){(IMM[k]||(IMM[k]={})).d=d;if(IMM[k].vuole)apri(k);};
function prendi(k){var o=IMM[k];if(!o){o=IMM[k]={d:"",im:null,ok:false};var s=document.createElement("script");s.async=true;s.onload=function(){s.remove();};s.onerror=function(){s.remove();setTimeout(function(){IMM[k]=null;},4000);};s.src="buio/"+k+".js";document.head.appendChild(s);}return o;}
function apri(k){var o=IMM[k],i;if(o.im||!o.d)return;i=o.im=new Image();i.onload=function(){var f=function(){if(o.im===i)o.ok=true;};if(i.decode)i.decode().then(f,f);else f();};i.src=o.d;}
// un'immagine pronta da disegnare. Aperte ne restano poche: un foglio aperto pesa molto più del suo file
function carica(k){var o=prendi(k),i=TURNO.indexOf(k),q;o.vuole=true;if(!o.im)apri(k);if(i!==TURNO.length-1||i<0){if(i>=0)TURNO.splice(i,1);TURNO.push(k);while(TURNO.length>9){q=IMM[TURNO.shift()];if(q){q.im=null;q.ok=false;q.vuole=false;}}}return o;}
var tela=null,g=null,piccola=null,pg=null,quadro=null,W=0,H=0;
function pronta(w,h){if(!tela){tela=document.createElement("canvas");g=tela.getContext("2d",{willReadFrequently:true});piccola=document.createElement("canvas");pg=piccola.getContext("2d");}
if(W!==w||H!==h){tela.width=piccola.width=w;tela.height=piccola.height=h;W=w;H=h;FERME.length=0;VIVA.k="";quadro=pg.createImageData(w,h);for(var i=3;i<quadro.data.length;i+=4)quadro.data[i]=255;}}
// dai grigi ai puntini, distribuendo l'errore sui vicini (Atkinson). «prima» è il disegno di un istante fa: dove il grigio è rimasto quello, i puntini tengono il loro posto;
// dove è cambiato si ricalcolano per qualche istante, così chi si sposta non lascia scie.
var TIENE=.2,POCO=.04;
function punti(v,prima){var L=W+4,b=new Float32Array(L*(H+3)),d=new Uint8Array(W*H),P=prima&&prima.d,R=P?prima.r:v.slice(),C=P?prima.c:new Uint8Array(W*H),x,y,p,i,o,n,e,k;
for(y=0,i=0;y<H;y++){p=y*L+1;for(x=0;x<W;x++,p++,i++){o=b[p]+v[i]/255;k=.5;if(P){e=v[i]-R[i];if(e>7||e<-7){R[i]=v[i];C[i]=8;}else if(C[i])C[i]--;k=C[i]?POCO:TIENE;k=P[i]?.5-k:.5+k;}n=o>k?1:0;e=(o-n)*.125;if(e){b[p+1]+=e;b[p+2]+=e;b[p+L-1]+=e;b[p+L]+=e;b[p+L+1]+=e;b[p+2*L]+=e;}d[i]=n;}b[y*L+L]=0;}return{d:d,r:R,c:C};}
// il soggetto di ogni immagine, in frazioni: da x a x, da y a y. L'immagine riempie tutto lo schermo, ma il soggetto resta sempre dentro
var SOGG={corna0:[.06,.94,.14,.90],corna1:[.06,.94,.14,.90],corna2:[.06,.94,.14,.90],peloso:[.12,.88,.24,.73],presenza:[.10,.97,.14,.74],zampe:[.17,.87,.27,.78],fumatore:[.24,.72,.22,.78],telo:[.16,.84,.17,.78],stella0:[.5,.5,.4,.5],stella1:[.5,.5,.4,.5],
macina:[.19,.86,.12,.89],acqua:[.16,.84,.24,.84],caffe:[.20,.82,.03,.90],coperchio:[.17,.81,.18,.88],fuoco:[.16,.79,.13,.91],gira:[.12,.88,.21,.77],carbone:[.07,.95,.19,.83],versa:[.09,.96,.12,.83],bevi:[.09,.88,.28,.79],tenda:[.05,.95,.10,.84],fondo:[.05,.95,.13,.90]};
// z è quanto ci si è avvicinati: cresce l'immagine, mai il puntino
function posto(k,iw,ih,z){var q=SOGG[k]||[0,1,0,1],s=min(max(W/iw,H/ih),W/iw/max(.01,q[1]-q[0]),H/ih/max(.01,q[3]-q[2])),c=(q[0]+q[1])/2,r=(q[2]+q[3])/2,w=iw*s,h=ih*s,f=function(S,l,m){return l>=S?min(0,max(S-l,S/2-m*l)):max(0,min(S-l,S/2-m*l));},x=f(W,w,c),y=f(H,h,r),v;
if(z&&z!==1){v=VERSO[k]||[c,r];x+=w*v[0]*(1-z);y+=h*v[1]*(1-z);w*=z;h*=z;}return{x:x,y:y,dw:w,dh:h};}
function nero(){g.globalAlpha=1;g.fillStyle="#000";g.fillRect(0,0,W,H);g.imageSmoothingEnabled=true;g.imageSmoothingQuality="high";}
function grigi(){var a=g.getImageData(0,0,W,H).data,v=new Uint8Array(W*H),i;for(i=0;i<v.length;i++)v[i]=a[i*4];return v;}
// la posa p di un foglio, in x y w h: fra una posa e l'altra si sfuma. Due pixel in dentro: niente bordo della posa accanto
function posa(o,q,p,x,y,w,h){var l=o.im.naturalWidth/q.c,m=o.im.naturalHeight/q.r,j=floor(p),k=p-j,f=function(j,a){j=q.f?j%q.n:min(q.n-1,j);var i=w/l*2,e=h/m*2;g.globalAlpha=a;g.drawImage(o.im,j%q.c*l+2,floor(j/q.c)*m+2,l-4,m-4,x+i,y+e,w-2*i,h-2*e);};f(j,1);if(k>.02)f(j+1,k);g.globalAlpha=1;}
function passo(q,t,D,fermo){var p=q.p?q.p(fermo?0:t,D):fermo?0:t*q.f%q.n;return p<0?-1:Math.round(p*3)/3;}
// disegna i grigi della scena k all'istante t; torna una chiave (se è la stessa, non è cambiato niente) oppure falso se l'immagine non c'è ancora
var VIVA={k:"",q:"",d:null};
function ritrai(k,t,D,fermo,z){var F=FOGLI[k],o=carica(k),b,q,p,c,i,l;if(!o.ok)return false;
if(F){p=passo(F,t,D,fermo);b=posto(k,o.im.naturalWidth/F.c,o.im.naturalHeight/F.r,z);c=""+p;}
else{b=posto(k,o.im.naturalWidth,o.im.naturalHeight,z);c="";}
var P=(PEZZI[k]||[]).map(function(q){var o=carica(q.s),p=o.ok?passo(q,t,D,fermo):-1;c+="|"+p;return{q:q,o:o,p:p};});
l=!fermo&&(k in GUASTO)?max(.24,neon(t+GUASTO[k])):1;c+="|"+l.toFixed(2)+"|"+(z||1).toFixed(3);
if(VIVA.k===k&&VIVA.q===c)return c||"0";
nero();if(F)posa(o,F,p,b.x,b.y,b.dw,b.dh);else g.drawImage(o.im,b.x,b.y,b.dw,b.dh);
for(i=0;i<P.length;i++)if(P[i].p>=0){q=P[i].q;posa(P[i].o,q,P[i].p,b.x+q.x*b.dw,b.y+q.y*b.dh,q.w*b.dw,q.h*b.dh);}
if(l<1){g.globalAlpha=1-l;g.fillStyle="#000";g.fillRect(0,0,W,H);g.globalAlpha=1;}
ritrai.b=b;return c||"0";}
// La stella: stella0 è la stanza quasi al buio, stella1 la stessa stanza vista con la sua luce. La luce cresce da subito, finché tutto è bianco.
var STE={};
function stella(t,D,fermo){var p=fermo?.35:min(1,max(0,t/D)/.84),q=passo(FOGLI.stella0,t,D,fermo),c=q+"|"+p.toFixed(3),a,b,i,x,y,X,Y,r,h,I,k,v;if(!carica("stella0").ok||!carica("stella1").ok)return null;
if(VIVA.k==="stella"&&VIVA.q===c)return VIVA.d;
ritrai("stella0",t,D,fermo);a=grigi();b=ritrai.b;if(STE.w!==W||STE.h!==H){STE={w:W,h:H,G:new Float32Array(W*H)};for(y=0,i=0;y<H;y++)for(x=0;x<W;x++,i++){X=(x-b.x)/b.dw-.5;Y=(y-b.y-.4545*b.dh)/b.dw;r=Math.sqrt(X*X+Y*Y);h=Math.pow(Math.abs(Math.cos(4*Math.atan2(Y,X)+.55)),26);STE.G[i]=.0011/(r*r+.0011)+.9*h*.008/(r*r*1.6+.008)*Math.exp(-r*1.2);}}
ritrai("stella1",t,D,fermo);b=grigi();I=(Math.exp(5.4*p)-1)/16;k=min(1,p*2.2);h=min(6,I*.62);v=new Uint8Array(W*H);for(i=0;i<v.length;i++){x=a[i]*(1-.55*k)+255*((b[i]/255*.9+.02)*h+STE.G[i]*I*1.9*(1+.05*sin(t*5))+max(0,p-.78)*6);v[i]=x>255?255:x;}
a=punti(v,VIVA.k==="stella"?VIVA.m:null);VIVA={k:"stella",q:c,d:a.d,m:a};return a.d;}
// Gli occhi: una fotografia, ferma com'è. A muoversi sono l'inquadratura e la luce: un occhio, buio, l'altro occhio, buio, tutti e due.
// ogni ripresa: [x, y del centro nella foto, quanto è larga la foto rispetto allo schermo, in verticale e in orizzontale]
var RIPRESE=[[.235,.43,3.05,1.9],[.795,.44,3.05,1.9],[.505,.42,1.16,1]];
function occhi(t,D,fermo){var o=carica("occhio"),n,u,R,l,z,w,h,x,y,lx,ly,i,X,Y,r,v,c,f;if(!o.ok)return null;t=floor(t*6)/6;D=D||46;f=D/3;n=fermo?2:min(2,floor(t/f));u=t-n*f;R=RIPRESE[n];
l=fermo?1:n&&u<1.6?(u<.9?0:u<1.15?.45:0):!n&&u<.5?.5:n<2&&u>f-.35?.35:1;c=fermo?"f":""+t;if(VIVA.k==="occhio"&&VIVA.q===c)return VIVA.d;
z=1+(fermo?0:.05*u/f);w=(W<H?W*R[2]:max(W,H*o.im.naturalWidth/o.im.naturalHeight)*R[3])*z;if(n<2&&W<H)w=max(w,H*1.02*o.im.naturalWidth/o.im.naturalHeight);h=w*o.im.naturalHeight/o.im.naturalWidth;
x=W/2-R[0]*w+(fermo?0:sin(t*.37)*.012*W);y=(W<H?.46:.5)*H-R[1]*h+(fermo?0:sin(t*.53+1)*.006*W);if(W>=H&&n===2)x=min(0,max(W-w,x));nero();if(l)g.drawImage(o.im,x,y,w,h);v=grigi();
// una lampada tenuta in mano, che gira piano
if(l&&!fermo){lx=W*(.5+.3*sin(t*.62+n*2));ly=H*(.45+.07*sin(t*.41));r=1/Math.pow(.62*max(W,min(H,h)),2);for(Y=0,i=0;Y<H;Y++)for(X=0;X<W;X++,i++)if(v[i]){z=((X-lx)*(X-lx)+(Y-ly)*(Y-ly))*r;v[i]=v[i]*l*(z<1?1-.72*z*(2-z):.28);}}
z=punti(v,VIVA.k==="occhio"?VIVA.m:null);VIVA={k:"occhio",q:c,d:z.d,m:z};return z.d;}
// i puntini della scena k al suo istante t
function disegno(k,t,fermo,D,z){var c;if(k==="stella")return stella(t,D,fermo);if(k==="occhio")return occhi(t,D,fermo);c=ritrai(k,t,D,fermo,z);if(!c)return null;if(VIVA.k===k&&VIVA.q===c)return VIVA.d;
c={k:k,q:c,m:punti(grigi(),VIVA.k===k||(k===TAZZA&&VIVA.k===CORNA)?VIVA.m:null)};c.d=c.m.d;VIVA=c;return c.d;}
// Le corna crescono davvero: corna0 è la tazza sola, corna1 le corna intere, corna2 dice quando arriva ogni punto (0 = non è corno). c va da 0 a 1.
// Si mescolano i grigi e solo dopo se ne fanno puntini: così la tazza resta nitida dal principio alla fine.
var FERME=[];
function ferma(k,netta){var i,o,b;for(i=0;i<FERME.length;i++)if(FERME[i].k===k)return FERME[i].v;o=carica(k);if(!o.ok)return null;nero();g.imageSmoothingEnabled=!netta;b=posto(k,o.im.naturalWidth,o.im.naturalHeight,1);g.drawImage(o.im,b.x,b.y,b.dw,b.dh);b={k:k,v:grigi()};FERME.push(b);return b.v;}
function corna(c){var a=ferma("corna0"),b=ferma("corna1"),m=ferma("corna2",true),i,q,o,v,z;if(!a||!b||!m)return null;c=Math.round(c*500)/500;if(VIVA.k===CORNA&&VIVA.q===c)return VIVA.d;
v=new Uint8Array(a.length);q=c*1.14;for(i=0;i<v.length;i++){z=a[i];if(z||b[i]){o=m[i]?(q-(m[i]-37)/213)*9:c;if(o>0)z+=(b[i]-z)*(o<1?o*o*(3-2*o):1);}v[i]=z;}
z=punti(v,VIVA.k===CORNA?VIVA.m:null);VIVA={k:CORNA,q:c,d:z.d,m:z};return z.d;}
// quando un'immagine arriva o se ne va, i puntini si accendono e si spengono uno a uno
var CASO=new Float32Array(65536);(function(){for(var i=0;i<65536;i++)CASO[i]=.002+.996*Math.random();})();
var ULT=null;
function mostra(c,d,f){if(c.style.transform)c.style.transform="";var x=c.getContext("2d"),K=c.width/W,a=quadro.data,i,j,n;
if(d&&f>=1&&ULT&&ULT.d===d&&ULT.c===c&&ULT.n===c.width)return;ULT=f>=1?{d:d,c:c,n:c.width}:null;
for(i=0,j=0;i<W*H;i++,j+=4){n=d&&d[i]&&(f>=1||f>CASO[(i*7919+(i>>8))&65535])?255:0;a[j]=a[j+1]=a[j+2]=n;}
pg.putImageData(quadro,0,0);x.imageSmoothingEnabled=false;x.drawImage(piccola,0,0,W*K,H*K);}
function mischia(l){var o=l.slice(),i,j,t;for(i=o.length-1;i>0;i--){j=floor(Math.random()*(i+1));t=o[i];o[i]=o[j];o[j]=t;}return o;}
// La luce del corridoio, e di qualche altra scena, è un neon guasto: [da quando, quanta]. All'inizio stenta ad accendersi, poi ogni tanto cede. Mai più di due accensioni in un secondo: di più può far male a chi è fotosensibile.
var NEON=[[0,0],[.6,.6],[.76,.1],[1.45,.4],[1.62,.1],[2.3,1],[6.1,.3],[6.3,1],[9.2,.1],[9.5,.75],[9.7,.1],[11.1,.5],[11.3,1],[15.4,.6],[15.6,1],[17.7,.1],[19.2,.35],[19.4,.1],[20.1,1],[24.2,.25],[24.4,1]],TORNA=3.2,GIRO=25;
function neon(t){var i,l=0;if(t>=GIRO)t=TORNA+(t-TORNA)%(GIRO-TORNA);for(i=0;i<NEON.length&&NEON[i][0]<=t;i++)l=NEON[i][1];return l===1?.97+.03*sin(t*9):l;}
// Il corridoio è l'unica scena senza puntini: grigi pieni, disegnati alla misura vera dello schermo. Le tende sono un foglio di pose, la figura un'immagine ferma e nitida sopra.
// Arriva da bordo a bordo; dove c'è spazio i piedi restano sopra il conto. f è quanto è comparsa; torna falso finché le immagini non ci sono
function corridoio(c,h,t,D,f,fermo){var F=FOGLI.corridoio,o=carica("corridoio"),p=carica("figura"),x=c.getContext("2d"),B=c.clientHeight||h,K=c.height/B,l,w,a,s,X,G=g;ULT=null;
x.globalAlpha=1;x.fillStyle="#000";x.fillRect(0,0,c.width,c.height);if(!o.ok||!p.ok)return false;
w=p.im.naturalWidth;a=p.im.naturalHeight;s=c.width>c.height?c.height/a/(B<520?.94:.74):max(c.width/w,(c.height-140*K)/a/.89);
s*=fermo?1:vicino(NEONE,t/D);X=(c.width-w*s)/2;var Y=c.width>c.height?0:-.05*a*s;x.imageSmoothingEnabled=true;x.imageSmoothingQuality="high";
g=x;posa(o,F,fermo?0:t*F.f%F.n,X,Y,w*s,a*s);g=G;x.drawImage(p.im,X,Y,w*s,a*s);
l=f*(fermo?1:neon(t));if(l<1){x.globalAlpha=1-l;x.fillRect(0,0,c.width,c.height);x.globalAlpha=1;}
if(c.style.transform)c.style.transform="";return true;}
// le altre scene sotto lo stesso neon, ognuna a un punto diverso del guasto
var GUASTO={presenza:3.4,telo:12.6,zampe:8};
// quanto ci si avvicina, da quando l'immagine appare a quando se ne va. Il chicco e la presenza vengono da lontano e continuano a crescere
var DA={peloso:.62,presenza:1,corridoio:1},A={peloso:1.75,presenza:1.6,corridoio:1.08,telo:1.08};
var VERSO={presenza:[.66,.34]};                             // dove si va avvicinandosi
function vicino(k,p){var a=DA[k]||1;return a*Math.pow((A[k]||a)/a,min(1,max(0,p)));}
// i file di una scena
function file(k){return k===CORNA?["corna0","corna1","corna2"]:k==="stella"?["stella0","stella1"]:k===NEONE?[k,"figura"]:[k].concat((PEZZI[k]||[]).map(function(q){return q.s;}));}
function tutti(l){l.forEach(function(k){file(k).forEach(prendi);});}
// il lato di un puntino: il più sottile che lo schermo porta bene, mai sotto 0,6 px e mai più di un milione e mezzo in tutto. K pixel veri dello schermo, p px CSS
function punto(w,h){var r=window.devicePixelRatio||1,K=1;while(K<8&&(K/r<.6||w*h*r*r/K/K>1.5e6))K++;return{K:K,p:K/r};}
window.BUIO={
punto:punto,
carica:function(){tutti([TAZZA,"macina","acqua","caffe","coperchio","fuoco","gira"]);},
// l'ordine delle apparizioni: cambia un poco ogni volta, ma nessuna torna
sogno:function(){var f=mischia(FANTASMI);return[CORNA,PRIMA,f[0]].concat(mischia(ALTRI),ULTIMI,[f[1],FINE]);},
buio:function(){tutti([CORNA,PRIMA].concat(FANTASMI,ALTRI,ULTIMI,[FINE,VOLTO,"carbone","versa","bevi","tenda","fondo"]));},
// una scena del rito sulla tela c: w e h in puntini, t in secondi da quando si apre. Torna falso finché l'immagine non c'è.
scena:function(c,w,h,k,t,fermo){pronta(w,h);var d=disegno(k,t,fermo);mostra(c,d,fermo||k===TAZZA?1:liscio(-.3,.5,t));return!!d;},
// il buio mentre il caffè scende: che cosa si vede dopo «s» secondi su «tot».
// z tiene il turno: {i: quale, da: da quando, via: quando è stata toccata, verso: 1 avanti, -1 indietro, ord: l'ordine di questa volta, fin: da quando c'è la figura}. Con z.ora la figura arriva prima; arriva prima anche se, a forza di toccare, le altre sono finite.
attesa:function(c,w,h,s,tot,z,fermo){pronta(w,h);var u,f,k,q,n=z.ord.length,D,d,C,v;
if(!z.dur)z.dur=APRE;
if(!z.fin&&(s>=tot-CHIUSA||z.ora)){z.fin=s;z.via=0;}
if(z.fin&&z.via&&z.verso<0&&!z.ora&&s<tot-CHIUSA-2){if(s-z.via<=.4){corridoio(c,h,max(0,s-z.fin-.5),CHIUSA,1-liscio(0,.36,s-z.via),fermo);return;}z.fin=0;z.da=s;z.via=0;z.visto=1;z.dur=max(6,(tot-CHIUSA-s)/(n-z.i));}
if(!z.fin&&((z.via&&s-z.via>.4)||s-z.da>z.dur)){if(z.via&&z.verso<0){z.i=max(0,z.i-1);}else if(z.i>=n-1)z.fin=s;else z.i++;
z.visto=z.via&&z.verso<0;z.da=s;z.via=0;if(!z.fin)z.dur=(tot-CHIUSA-s)/(n-z.i);}
if(z.fin&&s-z.fin>=.5){z.k=VOLTO;if(!corridoio(c,h,s-z.fin-.5,CHIUSA,1,fermo))z.fin=s-.5;return;}
u=s-z.da;k=z.k=z.ord[z.i];D=z.dur;C=(A[k]||1)>1.2?floor(u*6)/6:u; // chi si avvicina va al passo di un vecchio film: i puntini non friggono
q=k===CORNA;f=(q&&!z.visto?1:liscio(-.15,1,u))*(1-liscio(D-1.1,D-.05,u));if(z.via)f*=1-liscio(0,.36,s-z.via);if(z.fin)f*=1-liscio(0,.45,s-z.fin);
v=C;C=fermo||z.visto?1:min(1,max(0,(u-SOLA)/CRESCE));            // prima la tazza sola, intera; poi dal caffè nascono le corna
if(q&&u>CRESCE-12)file(TAZZA).forEach(carica);              // la tazza intera è pronta prima che la crescita finisca
d=q&&C<1?corna(C):disegno(q?TAZZA:k,q?u:v,fermo,D,fermo?1:Math.round(vicino(k,v/D)*400)/400)||(q?corna(1):null);
if(!d&&!z.via&&u<1.5)z.da=s;                                  // il tempo parte quando l'immagine c'è; poi non torna indietro
if(u>1.5)file(z.i<n-1?z.ord[z.i+1]:VOLTO).forEach(carica);
mostra(c,d,f);}
};
})();
