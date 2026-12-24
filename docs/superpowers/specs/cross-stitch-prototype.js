let seed=7;const R=()=>(seed=(seed*16807)%2147483647)/2147483647,rr=(a,b)=>a+(b-a)*R(),PI=Math.PI,W=394,H=800;
const S=new URLSearchParams(location.search).get('s');
function petal(x,y,a,L,w,bend,o={}){const n=26,p=o.p||1,q=o.q||.8,m=o.map||(v=>v);let sp=[],l=[],r=[],cx=0,cy=0;
 for(let i=0;i<=n;i++){const t=i/n,A=a+bend*t,wd=w*Math.pow(Math.sin(PI*Math.pow(t,p))+1e-6,q)+(o.b||0)*(1-t);
  const nx=-Math.sin(A),ny=Math.cos(A);sp.push([cx,cy]);l.push([cx+nx*wd,cy+ny*wd]);r.push([cx-nx*wd,cy-ny*wd]);cx+=Math.cos(A)*L/n;cy+=Math.sin(A)*L/n}
 const f=v=>{const u=m(v);return[u[0]+x,u[1]+y]};return{sp:sp.map(f),l:l.map(f),r:r.map(f),role:o.role,sh:o.sh||0}}
const UP=-PI/2;
function stem(x0,y0,x1,y1,c,w){const l=[],r=[],sp=[];for(let i=0;i<=30;i++){const t=i/30,mx=(x0+x1)/2+c,my=(y0+y1)/2,u=1-t;
 const x=u*u*x0+2*u*t*mx+t*t*x1,y=u*u*y0+2*u*t*my+t*t*y1,dx=2*u*(mx-x0)+2*t*(x1-mx),dy=2*u*(my-y0)+2*t*(y1-my),d=Math.hypot(dx,dy);
 sp.push([x,y]);l.push([x-dy/d*w,y+dx/d*w]);r.push([x+dy/d*w,y-dx/d*w])}
 return{sp,l,r,role:'stem',sh:0,end:Math.atan2(y1-((y0+y1)/2),x1-((x0+x1)/2+c))}}
function tulip(x,y,s,a){const P=(d,L,w,b,o)=>petal(x,y,a+d,L*s,w*s,b,o);return[
 P(-.2,102,20,.1,{role:'tb',p:1.2}),P(.2,102,20,-.1,{role:'tb',p:1.2}),
 P(-.78,112,25,1.0,{role:'ts',p:.85,sh:-1}),P(.78,112,25,-1.0,{role:'ts',p:.85,sh:1}),P(0,94,31,0,{role:'tf',p:.78,q:.7})]}
function lily(x,y,s,rot,sq=.82){const c=Math.cos(rot),n=Math.sin(rot),map=([u,v])=>{v*=sq;return[u*c-v*n,u*n+v*c]},out=[];
 for(const k of[1,3,5])out.push(petal(x,y,k*PI/3-PI/6+.2,104*s,15*s,-.35,{map,role:'lb',p:.9,b:3*s}));
 for(const k of[0,2,4])out.push(petal(x,y,k*PI/3-PI/6+.2,106*s,24*s,.4,{map,role:'lf',p:.9,b:4*s}));
 for(let k=0;k<6;k++){const a=-1.9+k*.42,e=petal(x,y,a,(46+(k%2)*9)*s,1.3*s,.45,{role:'st',q:.2});out.push(e);const t=e.sp[26];
  out.push(petal(t[0]-7*s*Math.cos(a+1.6),t[1]-7*s*Math.sin(a+1.6),a+1.6,15*s,3.6*s,.2,{role:'an'}))}
 return out}
function bud(x,y,s,a){return[petal(x,y,a-.12,74*s,12*s,.1,{role:'lb',p:.8}),petal(x,y,a+.05,78*s,11*s,.05,{role:'lf',p:.85})]}
function plant(t,x,y,s,rot,x0,y0,c){const st=stem(x0,y0,x,y,c,(t=='t'?4:3.4)*Math.min(s,1.2)),o=[];
 const lf=(i,sd,L,w)=>{const p=st.sp[i];o.push(petal(p[0],p[1],UP+sd*.55,L*s,w*s,-sd*-.5,{role:'leaf',p:.75,sh:sd}))};
 if(t=='t'){lf(3,-1,190,17);lf(6,1,160,15)}else for(let i=4;i<24;i+=4)lf(i,i%8?1:-1,72,10);
 o.push(st);o.push(...(t=='t'?tulip(x,y,s,st.end+rot):t=='l'?lily(x,y,s,rot):bud(x,y,s,st.end+rot)));return o}
// layouts
const bloom=[['t',62,330,.95,0,120,840,-40],['t',318,300,1,0,290,840,50],['b',150,170,.9,-.2,190,840,-30],['l',255,190,.95,.3,215,840,40],
 ['t',196,400,1.15,0,196,840,10],['l',92,470,1.05,-.4,150,850,-30],['l',312,480,1.15,.5,260,850,30],['t',40,640,1,-.1,70,860,-10],['t',352,660,1,.1,330,860,10],['l',196,625,1.2,.1,196,860,0]];
const frameF=[['t',60,640,.95,0,60,860,-10],['t',336,628,1,0,330,860,10],['b',28,560,.8,-.1,20,860,0],['l',130,690,.95,-.4,120,870,0],['t',205,660,.85,0,200,860,0],['l',275,715,1,.4,270,870,0],
 ['l',330,95,.9,.6,420,-60,0],['l',60,80,.95,-.5,-40,-60,0]];
const cover=[['t',95,330,.95,0,140,840,-20],['t',305,330,.95,0,260,840,20],['l',200,235,1.15,.15,200,840,0],['b',300,190,.8,.2,230,840,40],['b',98,190,.8,-.2,180,840,-40],['l',110,470,1.05,-.5,170,840,-10],['l',290,480,1.1,.5,240,840,10],['t',200,520,1.15,0,200,840,0]];
const build=L=>L.flatMap(a=>plant(...a));
const line=(g,p)=>{g.beginPath();p.forEach((q,i)=>i?g.lineTo(...q):g.moveTo(...q))};
const shape=(g,o)=>{line(g,[...o.l,...o.r.slice().reverse()]);g.closePath()};
const at=(o,t,s)=>{const f=t*26*(o.sp.length-1)/26,i=Math.min(o.sp.length-1,Math.round(f)),e=s>0?o.r[i]:o.l[i],c=o.sp[i],k=Math.abs(s);return[c[0]+(e[0]-c[0])*k,c[1]+(e[1]-c[1])*k]};
const vein=(g,o,s,a=.05,b=.9)=>{const p=[];for(let t=a;t<=b;t+=.04)p.push(at(o,t,s));line(g,p);g.stroke()};
const lg=(g,o,...c)=>{const a=o.sp[0],b=o.sp.at(-1),r=g.createLinearGradient(...a,...b);c.forEach((k,i)=>r.addColorStop(i/(c.length-1),k));return r};
function grain(g,a,w=W,h=H){const n=document.createElement('canvas');n.width=w;n.height=h;const x=n.getContext('2d'),d=x.createImageData(w,h);for(let i=0;i<d.data.length;i+=4){const v=R()*255;d.data[i]=d.data[i+1]=d.data[i+2]=v;d.data[i+3]=a}x.putImageData(d,0,0);g.drawImage(n,0,0)}
function snow(g,n,c,m=3){g.fillStyle=c;for(let i=0;i<n;i++){g.beginPath();g.arc(rr(0,W),rr(0,H),rr(.8,m),0,7);g.fill()}}
const ST={};
// ---------- Art Nouveau
ST.nouveau={css:'Federo',ink:'#2b2a1c',paper:'#e3e6c8',
 bg(g,k){g.fillStyle=k=='plain'?'#35584f':'#8fae98';g.fillRect(0,0,W,H);if(k=='plain'){return}
  const cx=197,cy=k=='greet'?370:300,r=165;g.save();g.lineWidth=1.2;g.strokeStyle='#5f8573';for(let i=0;i<60;i++){const a=i/60*2*PI;g.beginPath();g.moveTo(cx+r*Math.cos(a),cy+r*Math.sin(a));g.quadraticCurveTo(cx+330*Math.cos(a+.25),cy+330*Math.sin(a+.25),cx+700*Math.cos(a),cy+700*Math.sin(a));g.stroke()}
  g.fillStyle='#c79a3e';g.beginPath();g.arc(cx,cy,r+20,0,7);g.fill();g.lineWidth=3;g.strokeStyle='#2b2a1c';g.stroke();
  g.fillStyle='#e9dfae';g.beginPath();g.arc(cx,cy,r-14,0,7);g.fill();g.stroke();
  for(let i=0;i<28;i++){const a=i/28*2*PI;g.save();g.translate(cx+(r+3)*Math.cos(a),cy+(r+3)*Math.sin(a));g.rotate(a+PI/2);g.beginPath();g.moveTo(0,12);g.bezierCurveTo(-16,4,-10,-12,0,-4);g.bezierCurveTo(10,-12,16,4,0,12);g.fillStyle=i%2?'#7f2f3c':'#35584f';g.fill();g.lineWidth=1.3;g.stroke();g.restore()}g.restore()},
 draw(g,o){const c={stem:['#5d7a45','#7f9a56'],leaf:['#38604a','#86a561'],tb:['#7a2738','#a9465a'],ts:['#8f3044','#d98a86'],tf:['#a83e50','#eeb1a0'],lb:['#c9cf9c','#efe9cf'],lf:['#b9c98c','#fffbea','#fff6e4'],st:['#8a8a3a','#8a8a3a'],an:['#b5601f','#d98a2b']}[o.role];
  shape(g,o);g.fillStyle=lg(g,o,...c);g.fill();g.strokeStyle='#2b2a1c';g.lineJoin='round';
  if(!/st|an/.test(o.role)){g.lineWidth=.7;g.globalAlpha=.55;for(const s of/leaf|lf|lb/.test(o.role)?[-.45,0,.45]:[-.66,-.33,0,.33,.66])vein(g,o,s,.12,.84);g.globalAlpha=1}
  shape(g,o);g.lineWidth=/st$|an/.test(o.role)?1.1:2.6;g.stroke()},
 post(g,k){if(k=='plain'||k=='cover')return;g.strokeStyle='#2b2a1c';g.lineWidth=16;g.strokeRect(8,8,W-16,H-16);g.strokeStyle='#c79a3e';g.lineWidth=9;g.strokeRect(9,9,W-18,H-18);grain(g,9)},
 greet(g){g.fillStyle='#7f2f3c';g.textAlign='center';g.font='58px Federant';g.fillText('Merry',197,355);g.font='50px Federant';g.fillText('Christmas',197,412)}};
// ---------- woodblock
ST.woodblock={css:'Shippori Mincho',ink:'#16294a',paper:'#e8e4d6',
 bg(g,k){const r=g.createLinearGradient(0,0,0,H);[[0,'#0f2a55'],[.22,'#2f62930'.slice(0,7)],[.55,'#9dbdc6'],[.8,'#dfe3d6'],[1,'#e9e2cb']].forEach(a=>r.addColorStop(...a));g.fillStyle=r;g.fillRect(0,0,W,H);if(k=='plain'){g.fillStyle='#b93227';g.fillRect(0,0,W,H);return}
  if(k!='plain'){g.fillStyle='#d8412f';g.beginPath();g.arc(k=='greet'?197:120,k=='greet'?330:215,k=='greet'?150:88,0,7);g.fill()}
  // snowy hills
  for(const[y,c,a]of[[590,'#7fa3b4',50],[640,'#f3f1e6',34]]){g.beginPath();g.moveTo(0,H);for(let x=0;x<=W;x+=4)g.lineTo(x,y-a*Math.sin(x/95+y)-12*Math.sin(x/37));g.lineTo(W,H);g.fillStyle=c;g.fill();g.strokeStyle='#16294a';g.lineWidth=1.4;g.stroke()}},
 draw(g,o){const c={stem:'#3f6b4f',leaf:o.sh>0?'#2f5a4c':'#5d8a5c',tb:'#8e1f26',ts:'#c93a2e',tf:'#dd5a3e',lb:'#cfdcdc',lf:'#f8f5ea',st:'#b9c08a',an:'#b4481f'}[o.role];
  shape(g,o);g.fillStyle=c;g.fill();g.save();g.clip();
  const dk={leaf:'#16294a',tb:'#5a0f1c',ts:'#8e1f26',tf:'#8e1f26',lb:'#5c86a0',lf:'#8fb3bd'}[o.role];if(dk){shape(g,o);g.fillStyle=lg(g,o,dk,dk+'00',dk+'00');g.fill()}g.restore();
  g.strokeStyle='#16294a';g.lineCap='round';if(/leaf|t[bsf]|l[bf]/.test(o.role)){g.lineWidth=.9;for(const s of o.role=='leaf'?[0]:o.role[0]=='l'?[-.12,.12]:[-.5,0,.5])vein(g,o,s,.08,o.role=='leaf'?.95:.6);
   if(o.role=='lf'){g.fillStyle='#b4481f';for(let i=0;i<9;i++){const p=at(o,rr(.2,.5),rr(-.6,.6));g.beginPath();g.arc(...p,1.3,0,7);g.fill()}}}
  // swelling key line
  for(const sd of['l','r'])for(let i=1;i<o[sd].length;i++){g.lineWidth=/st$|an/.test(o.role)?.9:1+1.5*Math.sin(i/o[sd].length*PI);line(g,[o[sd][i-1],o[sd][i]]);g.stroke()}},
 post(g,k){snow(g,130,'#fbfaf2',4.2);g.globalAlpha=.06;g.strokeStyle='#16294a';g.lineWidth=1;for(let y=0;y<H;y+=5){g.beginPath();for(let x=0;x<=W;x+=12)g.lineTo(x,y+4*Math.sin(x/90+y/70));g.stroke()}g.globalAlpha=1;grain(g,14);
  if(k=='bloom'){g.fillStyle='#e8d9a0';g.fillRect(338,34,34,208);g.strokeStyle='#16294a';g.lineWidth=1.6;g.strokeRect(338,34,34,208);g.fillStyle='#16294a';g.font='21px "Yuji Boku"';g.textAlign='center';[...'メリクリスマス'].slice(0,0);g.save();[...'メリークリスマス'].forEach((c,i)=>{if(c=='ー'){g.save();g.translate(355,60+i*24-7);g.rotate(PI/2);g.fillText(c,0,7);g.restore()}else g.fillText(c,355,60+i*24)});g.restore()}},
 greet(g){g.fillStyle='#fbf7e8';g.textAlign='center';g.font='68px "Yuji Boku"';g.fillText('Merry',197,325);g.font='52px "Yuji Boku"';g.fillText('Christmas',197,392)}};
// ---------- stained glass
ST.glass={css:'Grenze',ink:'#1c1830',paper:'#efe6cf',
 bg(g,k){g.fillStyle='#0c0a12';g.fillRect(0,0,W,H);const p=[];for(let i=0;i<(k=='plain'?70:120);i++)p.push([rr(0,W),rr(0,H)]);let v;for(let j=0;j<3;j++){v=d3.Delaunay.from(p).voronoi([-5,-5,W+5,H+5]);p.forEach((_,i)=>{const c=v.cellPolygon(i);if(c)p[i]=[c.reduce((a,b)=>a+b[0],0)/c.length,c.reduce((a,b)=>a+b[1],0)/c.length]})}
  const cy=k=='greet'?340:280;v=d3.Delaunay.from(p).voronoi([-5,-5,W+5,H+5]);p.forEach((q,i)=>{const c=v.cellPolygon(i),d=Math.hypot(q[0]-197,q[1]-cy)/520;line(g,c);g.closePath();const h=k=='plain'?232+rr(-8,14):d<.32?rr(38,48):218+rr(-14,26),l=k=='plain'?rr(12,18):d<.32?rr(66,80):rr(24,44)*(1.15-d*.5);
   const e=g.createRadialGradient(q[0],q[1],2,q[0],q[1],60);e.addColorStop(0,`hsl(${h} 72% ${l+9}%)`);e.addColorStop(1,`hsl(${h} 76% ${l-8}%)`);g.fillStyle=e;g.fill();g.strokeStyle='#0c0a12';g.lineWidth=k=='plain'?2.5:4;g.stroke()})},
 draw(g,o){const c={stem:['#2c7a44','#63b659'],leaf:o.sh>0?['#0f5a43','#4fb56a']:['#1d7a4b','#a3d568'],tb:['#7d0f3c','#c2255c'],ts:['#a3123e','#f0525f'],tf:['#d6243f','#ff9b6b'],lb:['#9ccf8c','#cfe6f5'],lf:['#b7dc7a','#ffffff','#fdf0f6'],st:['#f5c53d','#f5c53d'],an:['#f08a1c','#f5a623']}[o.role];
  shape(g,o);g.fillStyle=lg(g,o,...c);g.fill();g.save();g.clip();for(let i=0;i<14;i++){const p=at(o,R(),rr(-1,1));g.fillStyle=R()<.5?'#ffffff1f':'#00000014';g.beginPath();g.ellipse(...p,rr(4,16),rr(1,4),rr(0,3),0,7);g.fill()}g.restore();
  g.strokeStyle='#0c0a12';g.lineJoin='round';g.lineCap='round';if(/lf|lb|leaf/.test(o.role)){g.lineWidth=2;vein(g,o,0,.0,1)}if(o.role=='leaf'){g.lineWidth=2.4;line(g,[at(o,.5,-1),at(o,.55,1)]);g.stroke()}
  shape(g,o);g.lineWidth=/st$|an/.test(o.role)?1.6:4;g.stroke()},
 post(g,k){if(k=='plain')return;g.globalCompositeOperation='screen';const r=g.createRadialGradient(197,k=='greet'?340:280,10,197,300,420);r.addColorStop(0,'#ffe9a855');r.addColorStop(1,'#00000000');g.fillStyle=r;g.fillRect(0,0,W,H);g.globalCompositeOperation='source-over';grain(g,10);if(k=='cover')return;g.strokeStyle='#0c0a12';g.lineWidth=18;g.strokeRect(5,5,W-10,H-10)},
 greet(g){g.textAlign='center';g.lineJoin='round';for(const[t,y,s]of[['Merry',335,100],['Christmas',412,86]]){g.font=`700 ${s}px "Grenze Gotisch"`;g.strokeStyle='#0c0a12';g.lineWidth=13;g.strokeText(t,197,y);g.fillStyle='#d6243f';g.fillText(t,197,y)}}};
// ---------- Van Gogh
const VC={stem:['#3d6b35','#7d9a3a','#24503d'],leaf:['#2c5e4a','#6f9a45','#a8b84a','#1c4450'],tb:['#8e2417','#b53a1e'],ts:['#c2411c','#e0682a','#9c2a1a'],tf:['#e88a2e','#f2b13c','#d9562a'],lb:['#b9cfc4','#8fb5bf','#dfe2c4'],lf:['#fbf6df','#f3ebc0','#dbe6dc','#fffdf0'],st:['#c4a024'],an:['#a5481a','#c96a1c']};
function dab(g,x,y,a,L,w,c){g.save();g.translate(x,y);g.rotate(a);g.lineCap='round';const b=rr(-.12,.12)*L;for(const[dy,k,lw]of[[w*.12,'#00000040',w],[0,c,w],[-w*.24,'#ffffff38',w*.22],[w*.2,'#00000022',w*.16]]){g.strokeStyle=k;g.lineWidth=lw;g.beginPath();g.moveTo(-L/2,dy);g.quadraticCurveTo(0,dy+b,L/2,dy);g.stroke()}g.restore()}
const pick=a=>a[Math.floor(R()*a.length)];
ST.vangogh={css:'Caveat',ink:'#1d2f5c',paper:'#f0e6b8',
 bg(g,k){g.fillStyle=k=='plain'?'#4a3318':'#1d3a78';g.fillRect(0,0,W,H);const pl=k=='plain',sw=pl?[]:k=='greet'?[[70,210,60],[330,190,70],[197,540,60],[40,430,45],[360,440,50]]:[[80,90,58],[320,75,66],[197,250,60],[30,300,40],[372,330,46]];
  for(let i=0;i<(pl?3800:5200);i++){const x=rr(-5,W+5),y=rr(-5,H+5);let a=.35*Math.sin(x/70)+.3*Math.cos(y/60),c=pl?pick(['#6b4a22','#8a6128','#a87a30','#59401f','#7c5a2c']):pick(['#1d3a78','#2a55a0','#3f77b8','#16295c','#5c97c4','#27497f','#88b4c4']);
   if(pl)a=.1*Math.sin(x/50);
   for(const[X,Y,r]of sw){const d=Math.hypot(x-X,y-Y);if(d<r*1.7){a=Math.atan2(y-Y,x-X)+PI/2+.18;if(d<r*.36)c=pick(['#f7d94a','#fbeb8a','#f0b429']);else if(d<r&&Math.floor(d/9)%2)c=pick(['#e6d36a','#c9d08a','#a9c7a0'])}}
   dab(g,x,y,a+rr(-.12,.12),rr(13,24),rr(3.5,6),c)}},
 draw(g,o){const L=Math.hypot(o.sp.at(-1)[0]-o.sp[0][0],o.sp.at(-1)[1]-o.sp[0][1]);shape(g,o);g.fillStyle=VC[o.role][0];g.fill();g.strokeStyle='#17264f';g.lineWidth=/st$|an/.test(o.role)?1:4;g.lineJoin='round';g.stroke();
  const N=o.role=='st'?0:o.role=='an'?4:o.role=='stem'?L*.35:L*1.1;for(let i=0;i<N;i++){const t=rr(.06,.94),s=rr(-.82,.82),p=at(o,t,s),q=at(o,Math.min(1,t+.08),s),z=at(o,Math.max(0,t-.08),s);let c=pick(VC[o.role]);if(o.role=='lf'&&t<.28)c=pick(['#a8b84a','#d6cf6a']);dab(g,...p,Math.atan2(q[1]-z[1],q[0]-z[0]),o.role=='an'?5:rr(9,17),o.role=='an'?2.5:rr(2.6,4.4),c)}},
 post(){},
 greet(g){const m=document.createElement('canvas');m.width=W;m.height=H;const x=m.getContext('2d');x.textAlign='center';x.font='104px "Caveat Brush"';x.fillText('Merry',197,340);x.font='92px "Caveat Brush"';x.fillText('Christmas',197,424);const d=x.getImageData(0,0,W,H).data,I=(a,b)=>d[((b|0)*W+(a|0))*4+3]>90;
  g.lineJoin='round';g.strokeStyle='#14234c';g.lineWidth=15;g.textAlign='center';g.font='104px "Caveat Brush"';g.strokeText('Merry',197,340);g.font='92px "Caveat Brush"';g.strokeText('Christmas',197,424);g.fillStyle='#f0b429';g.font='104px "Caveat Brush"';g.fillText('Merry',197,340);g.font='92px "Caveat Brush"';g.fillText('Christmas',197,424);
  for(let i=0;i<16000;i++){const a=rr(0,W),b=rr(240,450);if(!I(a,b))continue;let best=0,bl=0;for(let k=0;k<8;k++){const t=k*PI/8;let l=0;for(let j=1;j<16&&I(a+j*Math.cos(t),b+j*Math.sin(t));j++)l++;for(let j=1;j<16&&I(a-j*Math.cos(t),b-j*Math.sin(t));j++)l++;if(l>bl){bl=l;best=t}}if(R()<.35)dab(g,a,b,best,8,2.6,pick(['#f7d94a','#fbeb8a','#f0b429','#fff6c4','#e89a2a']))}}};

ST.ascii={css:'JetBrains Mono',ink:'#d9f2e3',paper:'#0b1713',bg(){},post(){},greet(){},
 draw(g,o){const c={stem:['#1f7a48','#3fb56b'],leaf:o.sh>0?['#0f4a33','#2f9a5c']:['#17633f','#4cc275'],tb:['#6b1030','#a01f48'],ts:['#8f1836','#f0506a'],tf:['#d42a4c','#ffa08c'],lb:['#5f8f7a','#b9d3dc'],lf:['#9fcf70','#ffffff','#ffffff'],st:['#e8c33a','#e8c33a'],an:['#ff9a2e','#ff9a2e']}[o.role];
  shape(g,o);g.fillStyle=lg(g,o,...c);g.fill();g.strokeStyle='#06100c';g.lineWidth=/st$|an/.test(o.role)?0:4.5;if(g.lineWidth&&!/st$|an/.test(o.role))g.stroke();if(o.role=='st'){g.strokeStyle='#e8c33a';g.lineWidth=2.5;line(g,o.sp);g.stroke()}if(o.role=='tf'||o.role=='ts'){g.lineWidth=1.5;g.globalAlpha=.5;vein(g,o,-.4,.15,.8);vein(g,o,.4,.15,.8);g.globalAlpha=1}}};
const RAMP=' .,:;i1tfLCG08@';
function ascii(kind,list,w,h,cw=4.6,bgc='#06100c'){const s=document.createElement('canvas');s.width=W;s.height=H;const g=s.getContext('2d');g.fillStyle='#000';if(kind!='plain')build(list).forEach(o=>ST.ascii.draw(g,o));
 if(kind=='greet'){g.textAlign='center';g.fillStyle='#ffd766';g.font='800 100px "JetBrains Mono"';g.fillText('Merry',197,340);g.font='800 70px "JetBrains Mono"';g.fillText('Christmas',197,430)}
 const k=Math.max(w/W,h/H),ox=(W-w/k)/2,oy=(H-h/k)/2,ch=cw*1.75,d=g.getImageData(0,0,W,H).data,c=document.createElement('canvas');c.width=w*2;c.height=h*2;c.style.width=w+'px';c.style.height=h+'px';const x=c.getContext('2d');x.scale(2,2);if(bgc){x.fillStyle=bgc;x.fillRect(0,0,w,h)}x.font=`700 ${cw*1.66}px "JetBrains Mono"`;x.textBaseline='top';
 for(let Y=0;Y<h;Y+=ch)for(let X=0;X<w;X+=cw){let r=0,q=0,b=0,a=0,n=0;const x0=X/k+ox,y0=Y/k+oy;for(let j=0;j<ch/k;j+=1.5)for(let i=0;i<cw/k;i+=1.5){const u=((y0+j|0)*W+(x0+i|0))*4,al=(d[u+3]||0)/255;r+=(d[u]||0)*al;q+=(d[u+1]||0)*al;b+=(d[u+2]||0)*al;a+=al;n++}
  if(a/n<.12){if(bgc){const v=R();if(v<.045){x.fillStyle=v<.006?'#eafff4':'#5fae8a';x.fillText(v<.006?'*':pick(['.','.','·','0','1','+']),X,Y)}else{x.fillStyle='#123226';x.fillText(R()<.5?'0':'1',X,Y)}}continue}
  r/=n;q/=n;b/=n;const l=(r*.3+q*.59+b*.11)/255,i=Math.min(14,Math.max(2,Math.round(Math.pow(l,.6)*14)));const up=1.18;x.fillStyle=`rgb(${Math.min(255,r*up+14)},${Math.min(255,q*up+14)},${Math.min(255,b*up+14)})`;x.fillText(RAMP[i],X,Y)}
 return c}

// ---------- calligram: petals set from the letter's words
const WORDS='merry christmas every tulip and every lily opened just before you did merry christmas with all my love this whole garden is made of words i wrote for you '.split('');let wi=0;const nx=()=>WORDS[wi++%WORDS.length];
ST.words={css:'Vollkorn',ink:'#5c0d1c',paper:'#f6dcd6',
 bg(g,k){g.fillStyle=k=='plain'?'#4d0a18':'#8c1428';g.fillRect(0,0,W,H)},
 draw(g,o){const c=st.dark?{stem:'#3f6b45',leaf:'#3f6b45',tb:'#8c1428',ts:'#a81f36',tf:'#c8384a',lb:'#8a5a5a',lf:'#5c0d1c',st:'#b9801c',an:'#b9801c'}[o.role]:{stem:'#a9c48a',leaf:o.sh>0?'#7fae86':'#b4cc8c',tb:'#e06a6a',ts:'#f58f86',tf:'#ffc2ac',lb:'#d9c9c0',lf:'#fffaf0',st:'#f2c14e',an:'#f2c14e'}[o.role];
  if(o.role=='st'){g.strokeStyle=c;g.lineWidth=1.3;line(g,o.sp);g.stroke();return}
  if(o.role=='an'){shape(g,o);g.fillStyle=c;g.fill();return}
  shape(g,o);g.fillStyle=g.canvas.dataset.under||'#8c1428';g.fill();g.fillStyle=c+'1c';g.fill();g.strokeStyle=c+'66';g.lineWidth=.6;g.stroke();
  const len=o.sp.slice(1).reduce((a,p,i)=>a+Math.hypot(p[0]-o.sp[i][0],p[1]-o.sp[i][1]),0),wm=Math.max(...o.sp.map((_,i)=>Math.hypot(o.l[i][0]-o.r[i][0],o.l[i][1]-o.r[i][1])));
  const n=Math.max(1,Math.round(wm/7.4));g.fillStyle=c;g.textAlign='center';g.textBaseline='middle';
  const P=(t,s)=>{const f=t*(o.sp.length-1),i=Math.min(o.sp.length-2,Math.floor(f)),u=f-i,q=j=>{const e=s>0?o.r[j]:o.l[j],m=o.sp[j],k=Math.abs(s);return[m[0]+(e[0]-m[0])*k,m[1]+(e[1]-m[1])*k]},a=q(i),b=q(i+1);return[a[0]+(b[0]-a[0])*u,a[1]+(b[1]-a[1])*u,Math.atan2(b[1]-a[1],b[0]-a[0])]};
  const flip=Math.cos(P(.5,0)[2])<-.05;
  for(let r=0;r<n;r++){const s0=(r+.5)/n*2-1;let t=.05;while(t<.96){const T=flip?1-t:t,i=Math.round(T*(o.sp.length-1)),w=Math.hypot(o.l[i][0]-o.r[i][0],o.l[i][1]-o.r[i][1]),fs=Math.min(11,w/n*1.22);if(fs<2.2){t+=.02;continue}
    const ch=nx(),p=P(T,flip?-s0:s0);g.textRendering='geometricPrecision';g.font=`600 ${fs}px Vollkorn`;const m=g.measureText(ch).width+fs*.24;g.save();g.translate(p[0],p[1]);g.rotate(p[2]+(flip?PI:0));g.fillText(ch,0,0);g.restore();t+=m/len}}g.textBaseline='alphabetic'},
 post(){},
 greet(g){const m=document.createElement('canvas');m.width=W*4;m.height=H*4;const x=m.getContext('2d');x.scale(4,4);x.textRendering='geometricPrecision';x.textAlign='center';const T=()=>{x.font='italic 900 112px Vollkorn';x.fillText('Merry',197,335);x.font='italic 900 78px Vollkorn';x.fillText('Christmas',194,418)};x.fillStyle='#fffaf0';x.textAlign='left';x.font='600 7.4px Vollkorn';for(let y=235;y<450;y+=5.6){let X=-rr(0,30);while(X<W){const c=nx();x.fillText(c,X,y);X+=x.measureText(c).width+1.5}}
  const m2=document.createElement('canvas');m2.width=W*4;m2.height=H*4;const y2=m2.getContext('2d');y2.scale(4,4);y2.textAlign='center';y2.font='italic 900 112px Vollkorn';y2.fillText('Merry',197,335);y2.font='italic 900 72px Vollkorn';y2.fillText('Christmas',194,415);x.globalCompositeOperation='destination-in';x.drawImage(m2,0,0,W,H);g.textAlign='center';g.fillStyle='#fffaf04a';g.font='italic 900 112px Vollkorn';g.fillText('Merry',197,335);g.font='italic 900 72px Vollkorn';g.fillText('Christmas',194,415);g.drawImage(m,0,0,W,H)}};
// ---------- x-ray
ST.xray={css:'Spectral',ink:'#dfeaf5',paper:'#0d1a2c',
 bg(g,k){const r=g.createRadialGradient(197,380,20,197,380,560);r.addColorStop(0,k=='plain'?'#0f2036':'#15304f');r.addColorStop(1,'#04070f');g.fillStyle=r;g.fillRect(0,0,W,H)},
 draw(g,o){const c={stem:'120,200,190',leaf:'70,150,160',tb:'255,70,90',ts:'255,90,100',tf:'255,130,110',lb:'150,195,255',lf:'205,225,255',st:'255,215,140',an:'255,190,90'}[o.role];g.save();g.globalCompositeOperation='screen';
  if(o.role=='st'){g.strokeStyle=`rgba(${c},.8)`;g.lineWidth=1.1;line(g,o.sp);g.stroke();g.restore();return}
  shape(g,o);g.fillStyle=lg(g,o,`rgba(${c},.55)`,`rgba(${c},.13)`,`rgba(${c},.22)`);g.fill();g.save();g.clip();shape(g,o);for(const[w,a]of[[14,.07],[8,.1],[4,.16]]){g.lineWidth=w;g.strokeStyle=`rgba(${c},${a})`;g.stroke()}g.restore();
  if(o.role!='an'){g.strokeStyle=`rgba(${c},.3)`;g.lineWidth=.45;for(let s=-.9;s<.95;s+=o.role=='stem'?.9:.15)vein(g,o,s,.03,.97)}shape(g,o);g.strokeStyle=`rgba(${c},.6)`;g.lineWidth=.8;g.stroke();g.restore()},
 post(g,k){grain(g,10)},
 greet(g){g.textAlign='center';g.globalCompositeOperation='screen';for(const[t,y,z]of[['Merry',335,104],['Christmas',420,80]]){g.font=`${z}px "Italiana"`;g.shadowColor='#8fc0ff';g.shadowBlur=36;g.fillStyle='#cfe2ff66';g.fillText(t,197,y);g.shadowBlur=0;g.strokeStyle='#f2f8ff';g.lineWidth=1;g.strokeText(t,197,y)}g.globalCompositeOperation='source-over'}};
// ---------- cross stitch
ST.stitch={css:'Bitter',ink:'#163c33',paper:'#dfe9e4',draw:null};
const TH=['#f9f7ee','#dfe7e2','#b8cfd0','#d3dd9a','#f3bdaa','#ee7f74','#d63c48','#a81f36','#6f1129','#9cc06a','#5d9a52','#2f7548','#f2bf45','#d98324'].map(h=>[h,parseInt(h.slice(1,3),16),parseInt(h.slice(3,5),16),parseInt(h.slice(5),16)]);
const SY='·○/◇v+x■▲:=#$%'.split('');
function stitch(kind,list,w,h,c0=4.7,bg=true){const s=document.createElement('canvas');s.width=W;s.height=H;const g=s.getContext('2d',{willReadFrequently:true});const col={stem:['#2f7548','#5d9a52'],leaf:0,tb:['#6f1129','#6f1129'],ts:['#a81f36','#d63c48'],tf:['#d63c48','#ee7f74','#f3bdaa'],lb:['#b8cfd0','#b8cfd0'],lf:['#d3dd9a','#f9f7ee','#f9f7ee','#f9f7ee'],an:['#d98324','#d98324']};
 if(kind!='plain')build(list).forEach(o=>{if(o.role=='st'){g.strokeStyle='#f2bf45';g.lineWidth=2.6;line(g,o.sp);g.stroke();return}shape(g,o);g.fillStyle=lg(g,o,...(col[o.role]||(o.sh>0?['#2f7548','#2f7548','#5d9a52']:['#5d9a52','#5d9a52','#9cc06a'])));g.fill();if(/leaf|lf|lb|t/.test(o.role)&&o.role!='stem'){g.lineWidth=3.6;g.strokeStyle={leaf:'#2f7548',lf:'#b8cfd0',lb:'#8fb0b5',tf:'#a81f36',ts:'#6f1129',tb:'#6f1129'}[o.role];g.stroke()}});
 if(kind=='greet'){g.fillStyle='#f2bf45';g.textAlign='center';g.font='118px "Jersey 10"';g.fillText('Merry',197,335);g.font='94px "Jersey 10"';g.fillText('Christmas',197,415)}
 const k=Math.max(w/W,h/H),ox=(W-w/k)/2,oy=(H-h/k)/2,d=g.getImageData(0,0,W,H).data,c=document.createElement('canvas');c.width=w*2;c.height=h*2;c.style.width=w+'px';c.style.height=h+'px';const x=c.getContext('2d');x.scale(2,2);if(bg){x.fillStyle='#1f5144';x.fillRect(0,0,w,h);for(let Y=0;Y<h;Y+=c0)for(let X=0;X<w;X+=c0){x.fillStyle=`rgba(255,255,255,${rr(.03,.09)})`;x.fillRect(X+.6,Y+.6,c0-1.2,c0-1.2);x.fillStyle='#0d2c25';x.fillRect(X-.6,Y-.6,1.2,1.2)}}
 let row=0;for(let Y=0;Y<h;Y+=c0,row++)for(let X=0,cl=0;X<w;X+=c0,cl++){const u=((Math.min(H-1,(Y+c0/2)/k+oy)|0)*W+((X+c0/2)/k+ox|0))*4;const chart=kind=='bloom'&&Y<300+26*Math.sin(cl*.31)+R()*26;
  if(d[u+3]<140){if(bg&&kind!='plain'&&kind!='cover'&&!chart&&R()<.012){D1(x,X,Y,c0,'#f9f7ee')}continue}
  let b=0,bd=1e9;TH.forEach((t,i)=>{const e=(t[1]-d[u])**2+(t[2]-d[u+1])**2+(t[3]-d[u+2])**2;if(e<bd){bd=e;b=i}});
  if(chart){x.fillStyle=TH[b][0];x.globalAlpha=.28;x.fillRect(X+.3,Y+.3,c0-.6,c0-.6);x.globalAlpha=1;x.font='700 4.6px Bitter';x.textAlign='center';x.textBaseline='middle';x.fillText(SY[b],X+c0/2,Y+c0/2+.2)}else D1(x,X,Y,c0,TH[b][0]);
  }
 return c}

function D1(x,X,Y,c,h){const p=.55,e=c-.55;x.lineCap='round';for(const[a,b,f,q,k]of[[X+p,Y+e,X+e,Y+p,'#00000030'],[X+p,Y+p,X+e,Y+e,'#ffffff30']]){x.strokeStyle='#0006';x.lineWidth=c*.42;x.beginPath();x.moveTo(a+.3,b+.5);x.lineTo(f+.3,q+.5);x.stroke();x.strokeStyle=h;x.lineWidth=c*.38;x.beginPath();x.moveTo(a,b);x.lineTo(f,q);x.stroke();x.strokeStyle=k;x.lineWidth=c*.13;x.stroke()}}
const st=ST[S];
function cv(kind,list,w=W,h=H){if(S=='stitch')return stitch(kind,list,w,h,kind=='cover'?3.6:4.7);if(S=='ascii')return ascii(kind,list,w,h,kind=='cover'?3.2:3.7);const c=document.createElement('canvas');c.width=w*2;c.height=h*2;c.style.width=w+'px';c.style.height=h+'px';const g=c.getContext('2d');const k=Math.max(w/W,h/H);g.scale(2*k,2*k);g.translate((w/k-W)/2,(h/k-H)/2);
 // grain helper draws in logical px
 st.bg(g,kind);build(list).forEach(o=>st.draw(g,o));st.post(g,kind);if(kind=='greet')st.greet(g);return c}
function fr(){const f=document.createElement('div');f.className='f';document.body.append(f);f.style.fontFamily=`"${st.css}"`;return f}
document.fonts.ready.then(async()=>{for(const f of['50px Federant','50px Federo','50px "Yuji Boku"','20px "Shippori Mincho"','700 50px "Grenze Gotisch"','20px Grenze','50px "Caveat Brush"','500 20px Caveat','800 50px "JetBrains Mono"','400 20px "JetBrains Mono"','600 20px Vollkorn','italic 900 50px Vollkorn','50px Italiana','400 20px Spectral','700 50px "Pixelify Sans"','400 20px Bitter','50px "Jersey 10"','700 20px Bitter'])await document.fonts.load(f,f.includes('Yuji')?'Merryメリークスマ':'Merry');
 fr().append(cv('bloom',bloom));fr().append(cv('greet',frameF));
 let f=fr();f.append(cv('plain',[]));let c=document.createElement('div');c.className='card';c.append(cv('cover',cover,300,430));f.append(c);
 f.insertAdjacentHTML('beforeend',`<div class=hint style="color:${S=="xray"?st.ink:S=="ascii"?"#d9f2e3;font-size:17px;background:#06100c":st.paper};${S=='vangogh'?'font-size:28px;text-shadow:0 1px 4px #000':''}">Tap the card to open it</div>`);
 f=fr();f.append(cv('plain',[]));const s=document.createElement('div');s.className='stage';f.append(s);const o=document.createElement('div');o.className='card open';o.style.background=st.paper;s.append(o);
 o.innerHTML=`<div class=letter style="color:${st.ink};${S=='vangogh'?'font-size:24px;line-height:1.3':S=='ascii'?'font-size:14.5px;line-height:1.65':S=='woodblock'?'font-size:16.5px;line-height:1.7':''}"><h2 style="font-family:'${{nouveau:'Federant',woodblock:'Yuji Boku',glass:'Grenze Gotisch',vangogh:'Caveat Brush',ascii:'JetBrains Mono',words:'Vollkorn',xray:'Italiana',stitch:'Jersey 10'}[S]}'">Dear you,</h2><p>Your letter goes here. This is sample text, so you can see how the writing sits on the page.</p><p>Every tulip and lily opened just before you did.</p><p>Merry Christmas,<br>Me</p></div>`;
 const v=document.createElement('div');v.className='cover';v.append(cv('cover',cover,300,540));o.append(v);
 // corner flowers on letter
 const b=document.createElement('canvas');b.width=600;b.height=400;b.style.cssText='position:absolute;left:0;top:auto;bottom:0;width:300px;height:200px;inset:auto 0 0 0';b.dataset.under=st.paper;const g=b.getContext('2d');g.scale(2,2);if(S!='stitch'&&S!='words')build([['t',165,95,.62,0,170,260,0],['l',222,120,.6,.3,215,260,0],['t',275,85,.6,0,262,260,0]]).forEach(q=>st.draw(g,q));o.insertBefore(b,v);
 if(S=='ascii'||S=='stitch'){const L=[['t',165,95,.62,0,170,260,0],['l',222,120,.6,.3,215,260,0],['t',275,85,.6,0,262,260,0]].map(a=>[a[0],a[1]*1.313,a[2]*1.313+537,a[3]*1.313,a[4],a[5]*1.313,a[6]*1.313+537,a[7]]);const q=S=='stitch'?stitch('letter',L,300,609.1,3.3,false):ascii('letter',L,300,609.1,3.4,null);q.style.cssText='position:absolute;inset:auto auto 0 0;width:300px;height:609px';b.replaceWith(q);}if(S=='words'){build([['t',165,95,.62,0,170,260,0],['l',222,120,.6,.3,215,260,0],['t',275,85,.6,0,262,260,0]]).forEach(q=>{const F=g.fillStyle;st.dark=1;st.draw(g,q)})}const bd={words:'0 solid',stitch:'5px solid #dfe9e4',ascii:'2px solid #3fb56b',nouveau:'7px solid #c79a3e',glass:'7px solid #0c0a12',woodblock:'7px solid #e8e4d6'}[S];if(bd)document.querySelectorAll('.card:not(.open),.cover').forEach(e=>{e.style.border=bd;e.style.overflow='hidden'});document.title='ready'});
