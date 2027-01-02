// SCHIOBBO: le immagini del rito. Una tazza in cui c'è il mare, a puntini. Niente file: si disegna tutto qui.
// scena(c,s,k,t,o): sulla tela c, larga s punti, la scena k all'istante t. o.p parola da scrivere col sale, o.fermo senza movimento
(function(){"use strict";
var B=atob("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"),N=64,S=new Uint8Array(4096),i;for(i=0;i<4096;i++)S[i]=B.charCodeAt(i);
var G=new Uint8Array(256);for(i=0;i<256;i++)G[i]=Math.round(255*Math.pow(i/255,1.55)); // un puntino ogni due sembra più chiaro di un grigio a metà

var P=Math.PI,sin=Math.sin,cos=Math.cos,min=Math.min,max=Math.max,floor=Math.floor;
var m=null,g=null,im=null,W=0,H=0;
function lis(a,b,x){x=min(1,max(0,(x-a)/(b-a)));return x*x*(3-2*x);}
function caso(n){var x=sin(n*127.1+3.7)*43758.5453;return x-floor(x);}
function gr(v){v=Math.round(255*min(1,max(0,v)));return"rgb("+v+","+v+","+v+")";}
function ell(x,y,a,b){g.beginPath();g.ellipse(x,y,a,b,0,0,2*P);}
// il pelo del liquido: righe dall'orizzonte verso chi guarda. L'onda grossa viene avanti e cresce
function mare(x,y,a,b,t,o){var R=46,r,j,u,q,yy,h,X,l,A=o.onda||0,sc=o.chiaro||0;g.save();ell(x,y,a,b);g.clip();
g.fillStyle=gr(sc?.42:.02);g.fillRect(x-a,y-b*1.2,2*a,2.4*b);
for(r=0;r<R;r++){q=r/(R-1);u=Math.pow(q,1.5);yy=y-b+2*b*u;h=b*(.012+.075*u);
g.beginPath();for(j=0;j<=48;j++){X=x-a+2*a*j/48;l=sin(j*.21+t*.9+r*.55)*.5+sin(j*.093-t*.55+r*.31)*.8+sin(j*.43+t*1.3+r*1.7)*.2;
var w=Math.exp(-Math.pow((q-(t*.075%1.25))/.07,2))*(.35+A)*cos((X-x)/a*1.1);
g.lineTo(X,yy-h*(l+w*6));}g.lineTo(x+a,yy+b*.3);g.lineTo(x-a,yy+b*.3);g.closePath();
var v=sc?.4+.3*q+.1*sin(r*1.3+t):.02+.04*q;g.fillStyle=gr(v);g.fill();
var c=(sc?.5+.45*Math.pow(.5+.5*sin(r*1.1+t*.9),2):r%5?.03:.25+.5*Math.pow(.5+.5*sin(r*.7+t*.8),2));g.strokeStyle=gr(c);g.lineWidth=max(.9,b*(.008+.016*q));g.stroke();}
g.restore();}
// chi aspetta: seduto sulla tavola, a cavallo dell'acqua
function seduto(x,y,s,d){g.save();g.translate(x,y);g.scale(d*s,s);g.fillStyle=g.strokeStyle=gr(.97);g.lineCap="round";g.lineJoin="round";
g.beginPath();g.moveTo(-.42,.05);g.quadraticCurveTo(.1,.14,.62,-.2);g.quadraticCurveTo(.2,.2,-.42,.05);g.lineWidth=.05;g.fill();g.stroke();
g.lineWidth=.17;g.beginPath();g.moveTo(-.05,.0);g.quadraticCurveTo(-.1,-.24,.0,-.43);g.stroke();
g.lineWidth=.075;g.beginPath();g.moveTo(0,-.4);g.lineTo(.12,-.2);g.lineTo(.2,-.04);g.stroke();
g.lineWidth=.1;g.beginPath();g.moveTo(-.04,.0);g.lineTo(.17,.03);g.stroke();
ell(.03,-.62,.105,.125);g.fill();g.restore();}
// chi ha preso l'onda
function inpiedi(x,y,s,a){g.save();g.translate(x,y);g.rotate(a);g.scale(s,s);g.fillStyle=g.strokeStyle=gr(1);g.lineCap="round";g.lineJoin="round";
g.beginPath();g.moveTo(-.6,-.02);g.quadraticCurveTo(0,.14,.66,-.12);g.quadraticCurveTo(0,.02,-.6,-.02);g.lineWidth=.045;g.fill();g.stroke();
g.lineWidth=.1;g.beginPath();g.moveTo(-.26,0);g.lineTo(-.2,-.24);g.lineTo(-.02,-.36);g.lineTo(.12,-.18);g.lineTo(.22,-.02);g.stroke();
g.lineWidth=.16;g.beginPath();g.moveTo(-.03,-.38);g.lineTo(.1,-.66);g.stroke();
g.lineWidth=.07;g.beginPath();g.moveTo(-.34,-.62);g.quadraticCurveTo(-.12,-.56,.09,-.66);g.quadraticCurveTo(.3,-.6,.45,-.74);g.stroke();
ell(.17,-.84,.095,.11);g.fill();g.restore();}
// la tazza, vista un poco dall'alto
function corpo(x,y,a,b,h,pi){var q=g.createLinearGradient(x-a,0,x+a,0);q.addColorStop(0,gr(.16));q.addColorStop(.22,gr(.86));q.addColorStop(.42,gr(.62));q.addColorStop(.8,gr(.12));q.addColorStop(1,gr(.3));
if(!pi){g.strokeStyle=gr(.5);g.lineWidth=a*.13;g.beginPath();g.ellipse(x+a*.98,y+h*.42,a*.27,h*.27,.12,-P*.62,P*.66);g.stroke();g.strokeStyle=gr(.14);g.lineWidth=a*.05;g.beginPath();g.ellipse(x+a*.97,y+h*.44,a*.27,h*.27,.12,-P*.5,P*.6);g.stroke();}
g.fillStyle=q;g.beginPath();g.moveTo(x-a,y);g.bezierCurveTo(x-a*.98,y+h*.62,x-a*.72,y+h*.98,x-a*.42,y+h);g.quadraticCurveTo(x,y+h*1.1,x+a*.42,y+h);g.bezierCurveTo(x+a*.72,y+h*.98,x+a*.98,y+h*.62,x+a,y);g.closePath();g.fill();
ell(x,y,a,b);g.fillStyle=gr(.93);g.fill();ell(x,y+b*.05,a*.955,b*.93);g.fillStyle=gr(.2);g.fill();}
function ombra(x,y,a,b){var q=g.createRadialGradient(0,0,0,0,0,1);q.addColorStop(0,gr(.26));q.addColorStop(.7,gr(.09));q.addColorStop(1,gr(0));g.save();g.translate(x,y);g.scale(a,b);g.fillStyle=q;g.fillRect(-1,-1,2,2);g.restore();}
// l'onda che esce dalla tazza, con qualcuno sopra
function onda(x,y,a,t,p){var k=lis(0,1,p),h=a*1.02*k,b=sin(t*1.1)*a*.02,i,q,X,Y;g.save();g.beginPath();g.rect(0,0,W,y);g.ellipse(x,y,a*.95,a*.36,0,0,2*P);g.clip();
g.beginPath();g.moveTo(x-a*.95,y+a*.3);g.bezierCurveTo(x-a*.72,y-h*.05,x-a*.62,y-h*1.02,x-a*.02,y-h*1.08+b);g.bezierCurveTo(x+a*.33,y-h*1.1+b,x+a*.52,y-h*.82,x+a*.47,y-h*.55+b);
g.bezierCurveTo(x+a*.4,y-h*.8,x+a*.16,y-h*.84,x+a*.06,y-h*.58);g.bezierCurveTo(x-a*.06,y-h*.26,x+a*.36,y-h*.02,x+a*.95,y+a*.3);g.closePath();
q=g.createLinearGradient(x-a*.6,y-h,x+a*.2,y+a*.2);q.addColorStop(0,gr(.62));q.addColorStop(.5,gr(.2));q.addColorStop(1,gr(.05));g.fillStyle=q;g.fill();g.save();g.clip();
for(i=0;i<9;i++){g.strokeStyle=gr(.72-.05*i);g.lineWidth=a*.014;g.beginPath();g.moveTo(x-a*(.9-.1*i),y+a*.3);g.bezierCurveTo(x-a*(.64-.1*i),y-h*.1,x-a*(.5-.075*i),y-h*(.95-.03*i),x+a*(.03+.03*i),y-h*(1.0-.035*i)+b);g.stroke();}g.restore();
for(i=0;i<46;i++){q=(caso(i)+t*.11*(.5+caso(i+9)))%1;X=x+a*(-.05+.54*caso(i+50))+a*.12*q;Y=y-h*(1.09-.52*Math.pow(caso(i+50),2.4))+b-a*.06*sin(q*P)+a*.1*q*q;g.globalAlpha=1-q*q;g.fillStyle=gr(1);ell(X,Y,a*(.012+.026*caso(i+77)),a*(.012+.026*caso(i+77)));g.fill();}g.globalAlpha=1;g.restore();
if(k>.35)inpiedi(x+a*.2-a*.1*sin(t*.5),y-h*.2+b,a*.44*k,.3+.07*sin(t*1.3));}
function testo(s,x,y,c,v,st){g.font=(st||"italic ")+c+"px Literata,Georgia,serif";g.textAlign="center";g.textBaseline="middle";g.fillStyle=gr(v);g.fillText(s,x,y);}
// solo esempi, e il testo accanto lo dice: la parola vera la inventa chi beve
var ESEMPI=[[["sganga","schiobbo"],["frulmo","swappo"],["vurrio","bligo"]],[["thrumble","skwozz"],["flumber","snorvy"],["glimpo","brunkle"]]];
// una parola che non si legge, per quando la loro deve ancora nascere
function segno(n,x,y,c,v,q){var L=5+floor(caso(n)*4),K=L*14,w=L*c*.42,i,u,k,a,s;q=q===undefined?1:q;g.save();g.lineCap=g.lineJoin="round";g.strokeStyle=gr(v);g.lineWidth=c*.085;g.beginPath();
for(i=0;i<=K*q;i++){u=i/14;k=floor(u);a=u*2*P;s=.5+.5*cos(P*min(1,Math.abs(u-k-.5)*2));var h=.2+.1*caso(n*9+k)+(caso(n*5+k)>.68?.42*s*(caso(n*3+k)>.5?1:-.8):0);g.lineTo(x-w/2+w*i/K+c*(.1+.1*caso(n*7+k))*sin(a),y-c*h*cos(a+.5)*(h<0?-1:1)-c*.03*sin(u));}g.stroke();g.restore();}
var QUI={
// in attesa, dentro la tazza
tazza:function(t,o){var x=W*.47,y=H*.43,a=W*.36,b=a*.4;ombra(x,y+a*1.05,a*1.3,a*.24);corpo(x,y,a,b,a*1.02);mare(x,y+b*.1,a*.92,b*.86,t,{onda:.2});
var T=[[-.5,.1,.2,1],[.04,-.24,.17,1],[.5,.26,.22,-1]],i,q;for(i=0;i<(o.mini?2:3);i++){q=T[i];seduto(x+a*q[0],y+b*(q[1]+.14)+sin(t*.9+i*2)*a*.016,a*q[2]*(o.mini?2.3:1.95),q[3]);}},
// il sale nell'acqua
sale0:function(t){var x=W*.5,y=H*.56,a=W*.42,b=a*.36,i,q,f=t%7;ombra(x,y+a*.56,a*1.2,a*.2);corpo(x,y,a,b,a*.5,1);mare(x,y+b*.06,a*.93,b*.88,t,{chiaro:1});
for(i=0;i<150;i++){q=(f*.75-caso(i)*3.4);if(q<0||q>1)continue;g.fillStyle=gr(1);var X=x+a*(caso(i+31)-.5)*(.1+.42*q),s=W*.0045*(1+caso(i+3));g.fillRect(X,H*.04+(y-H*.04)*q*q,s,s);}},
caffe:function(t){var x=W*.47,y=H*.5,a=W*.34,b=a*.4,f=t%9,p=lis(.6,7,f),i;ombra(x,y+a*1.05,a*1.3,a*.24);corpo(x,y,a,b,a*1.02);
g.save();ell(x,y+b*.05,a*.955,b*.93);g.clip();mare(x,y+b*(.95-.85*p),a*(.6+.32*p),b*(.5+.36*p),t,{});g.restore();
if(f>.3&&f<7.4){g.strokeStyle=gr(.9);g.lineCap="round";g.lineWidth=a*.05;g.beginPath();for(i=0;i<=20;i++)g.lineTo(x+a*.02*sin(i*.7-t*9)*i/20,i/20*(y+b*(.55-.45*p))*lis(.3,.8,f));g.stroke();}},
// un dito, e l'acqua si apre
labbra:function(t){var x=W*.5,y=H*.56,a=W*.42,b=a*.36,f=t%4.2,n=floor(t/4.2)%3,X=x+a*[-.34,.3,.02][n],Y=y+b*[.2,-.1,.42][n],i,q,z=lis(0,.8,f)*(1-lis(1.1,2,f)),h=H*.5*(1-z);ombra(x,y+a*.56,a*1.2,a*.2);corpo(x,y,a,b,a*.5,1);mare(x,y+b*.06,a*.93,b*.88,t*.5,{chiaro:1});
g.save();ell(x,y+b*.06,a*.93,b*.88);g.clip();for(i=0;i<4;i++){q=f-.8-i*.38;if(q<0||q>2.6)continue;g.strokeStyle=gr(.03);g.globalAlpha=1-q/2.6;g.lineWidth=a*.022;ell(X,Y,a*.3*q,a*.12*q);g.stroke();}g.globalAlpha=1;g.restore();
if(z>.01){g.save();g.translate(X,Y-h);g.rotate(.2);q=g.createLinearGradient(-a*.09,0,a*.09,0);q.addColorStop(0,gr(.35));q.addColorStop(.35,gr(1));q.addColorStop(1,gr(.18));g.fillStyle=q;g.beginPath();g.moveTo(-a*.085,-H);g.lineTo(-a*.085,-a*.12);g.quadraticCurveTo(-a*.08,a*.035,0,a*.035);g.quadraticCurveTo(a*.08,a*.035,a*.085,-a*.12);g.lineTo(a*.085,-H);g.fill();g.fillStyle=gr(.75);ell(-a*.005,-a*.08,a*.05,a*.075);g.fill();g.restore();}},
// uno la prende
onda:function(t,o){var x=W*.47,y=H*.6,a=W*.33,b=a*.4,p=o.fermo?1:lis(.4,3.4,t%11)*(1-lis(9,10.6,t%11));ombra(x,y+a*1.02,a*1.3,a*.22);corpo(x,y,a,b,a*.98);mare(x,y+b*.1,a*.92,b*.86,t,{onda:.5});if(p>.02)onda(x,y+b*.1,a,t,p);seduto(x+a*.66,y+b*.1+sin(t)*a*.014,a*.34,-1);},
// due parole, una tazza
battuta:function(t,o){var x=W*.47,y=H*.68,a=W*.25,b=a*.4,f=o.fermo?4:t%6,i,q=lis(2.55,2.75,f),j=f>2.7&&f<3.6?sin((f-2.7)*34)*Math.exp(-(f-2.7)*5)*a*.05:0;ombra(x,y+a*1.05,a*1.3,a*.24);corpo(x,y+j,a,b,a);mare(x,y+j+b*.1,a*.92,b*.86,t+(f>2.7?sin(f*9)*Math.exp(2.7-f)*.6:0),{onda:f>2.7?1:0});
var E=ESEMPI[o.en?1:0],N=o.fermo?0:floor(t/6)%E.length;testo(E[N][0],W*.35,H*.2,W*.13,lis(.2,.9,f)*(1-.72*q)*(1-lis(5.4,6,f)));if(f>2.7)testo(E[N][1],W*.6,H*.37,W*.15*(1+.12*Math.exp((2.7-f)*5)),1-lis(5.4,6,f));},
// le parole salgono dalla tazza come vapore
parole:function(t){var x=W*.5,y=H*.8,a=W*.2,b=a*.4,i,n,q,k,X,Y;ombra(x,y+a*1.02,a*1.4,a*.24);corpo(x-a*.1,y,a,b,a*.95);mare(x-a*.1,y+b*.1,a*.92,b*.86,t,{onda:.3});
for(i=0;i<4;i++){q=t/10+i/4;n=floor(q);q-=n;k=n*4+i+1;X=W*(.5+.2*(i%2?1:-1)*lis(.1,.6,q)+.03*sin(t*.7+i));Y=y-b*.6-(H*.7)*q;g.globalAlpha=1;segno(k,X,Y,W*(.05+.075*lis(0,.5,q)),.95*lis(.06,.3,q)*(1-lis(.72,1,q)));}},
// l'acqua asciuga, resta il sale
sale:function(t,o){var s=o.p||"…",c=W*.3,y=H*.48,i,f=o.fermo?1:lis(2.5,9,t),w;g.font="italic "+c+"px Literata,Georgia,serif";w=g.measureText(s).width;c=min(c,c*W*.86/w);
g.save();g.beginPath();g.rect(0,0,W*(o.fermo?1:lis(.1,1.9,t)*1.05),H);g.clip();testo(s,W*.5,y,c,.62*(1-f)+.4*f);g.lineWidth=c*.02;g.lineJoin="round";g.strokeStyle=gr(.75+.25*f);g.strokeText(s,W*.5,y);g.restore();
for(i=0;i<110;i++){g.globalAlpha=f*(.4+.6*caso(i+5));g.fillStyle=gr(1);w=W*.004*(1+caso(i));g.fillRect(W*(.06+.88*caso(i+200)),y+c*(.9*(caso(i+300)-.5)+.5*(caso(i+310)-.5)),w,w);}g.globalAlpha=1;}
};
window.SCHIOBBO={scena:function(c,s,k,t,o){var h=Math.round(s*.96),d,a,i,x,y,j,z;o=o||{};if(!m){m=document.createElement("canvas");g=m.getContext("2d",{willReadFrequently:true});}
if(W!==s||H!==h){m.width=W=s;m.height=H=h;im=null;}if(c.width!==W||c.height!==H){c.width=W;c.height=H;}
g.setTransform(1,0,0,1,0,0);g.globalAlpha=1;g.fillStyle="#000";g.fillRect(0,0,W,H);QUI[k](t,o);
if(k==="caffe"||k==="labbra"||k==="sale0"){z=g.createLinearGradient(0,0,0,H*.3);z.addColorStop(0,"#000");z.addColorStop(1,"rgba(0,0,0,0)");g.fillStyle=z;g.fillRect(0,0,W,H*.3);} // chi viene dall'alto affiora dal buio
d=g.getImageData(0,0,W,H);a=d.data;z=o.inchiostro||[244,241,234];
for(y=0,i=0;y<H;y++)for(x=0,j=(y&63)<<6;x<W;x++,i+=4){if(G[a[i]]>S[j|(x&63)]){a[i]=z[0];a[i+1]=z[1];a[i+2]=z[2];a[i+3]=255;}else a[i+3]=0;}
c.getContext("2d").putImageData(d,0,0);}};
})();
