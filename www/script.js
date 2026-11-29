const $=s=>document.querySelector(s),$$=s=>[...document.querySelectorAll(s)];
const DEF={anim:0,speed:1,bright:1,mute:false,favs:[],layout:'A',pal:0,photo:null,wall:null,zoom:1,px:0,py:0};
let S=Object.assign({},DEF,JSON.parse(localStorage.getItem('cfx')||'{}'));
const save=()=>{try{localStorage.setItem('cfx',JSON.stringify(S))}catch(e){alert('Storage full: use a smaller photo')}};
const ANIMS=[['Neon RGB','ring',['#f0f','#0ff','#ff0']],['Fire Energy','fire',['#f50','#fa0','#ff0']],['Water Energy','water',['#08f','#0cf','#fff']],['Galaxy Space','galaxy',['#a0f','#0af','#fff']],['Electric Lightning','bolt',['#0ff','#fff','#08f']],['Cyberpunk','cyber',['#f0a','#0ff','#ff0']],['3D Battery','batt',['#0f8','#0cf','#fff']],['Digital Clock','clock',['#0f0','#0a0','#fff']],['Minimal Circle','min',['#fff','#888','#fff']],['Futuristic Energy','ring',['#0ff','#08f','#a0f']],['Plasma Energy','plasma',['#f0f','#80f','#0ff']],['Rainbow Wave','rainbow',['#f00','#0f0','#00f']]];
const PALS=[['Neon Blue',['#0af','#0ff','#fff']],['RGB Rainbow',['#f00','#0f0','#00f']],['Fire Energy',['#f50','#fa0','#ff0']],['Purple Galaxy',['#a0f','#f0f','#8af']],['Electric Green',['#0f4','#af0','#fff']],['Golden Energy',['#fb0','#ff8','#fff']]];
// ---- battery (native plugin, web fallback)
const Cap=window.Capacitor,native=Cap&&Cap.isNativePlatform&&Cap.isNativePlatform();
const Plug=(Cap&&Cap.Plugins&&Cap.Plugins.ChargeBattery)||null;
let B={level:null,charging:false,temp:null,health:null,status:'Unknown',source:''};
async function readBattery(){
 try{if(Plug){const r=await Plug.getInfo();B=r}
 else if(navigator.getBattery){const b=await navigator.getBattery();B={level:Math.round(b.level*100),charging:b.charging,status:b.charging?'Charging':'Discharging',temp:null,health:null,source:'web'}}}catch(e){}
 render()}
function render(){
 $('#hPct').textContent=B.level==null?'--%':B.level+'%';$('#hSt').textContent=B.level==null?'Battery data unavailable':B.status;
 $('#bInfo').innerHTML=`<p>Level: <b>${B.level??'n/a'}%</b></p><p>Status: <b>${B.status}</b></p><p>Health: <b>${B.health??'not supported'}</b></p><p>Temperature: <b>${B.temp!=null?B.temp+' °C':'not supported'}</b></p>`;}
let wasCharging=false,wasFull=false;
function onChange(){const open=$('#charge').classList.contains('on');
 if(B.charging&&!wasCharging)startCharge();
 if(!B.charging&&wasCharging&&open&&!manual)stopCharge();
 if(B.level===100&&B.charging&&!wasFull){beep(880);if(window.Notification&&Notification.permission==='granted')new Notification('CHARGE FX','Battery fully charged')}
 wasCharging=B.charging;wasFull=B.level===100}
(async()=>{await readBattery();onChange();
 if(Plug)Plug.addListener('battery',i=>{B=i;render();onChange()});
 else if(navigator.getBattery){const b=await navigator.getBattery();['levelchange','chargingchange'].forEach(e=>b.addEventListener(e,async()=>{await readBattery();onChange()}))}})();
// ---- navigation
function go(id){$$('.scr').forEach(s=>s.classList.toggle('on',s.id===id));if(id==='gallery')drawGrid()}
document.addEventListener('click',e=>{const g=e.target.closest('[data-go]');if(g)go(g.dataset.go)});
setTimeout(()=>{$('#splash').style.opacity=0;setTimeout(()=>$('#splash').remove(),600)},1400);
// ---- gallery
function drawGrid(){$('#grid').innerHTML=ANIMS.map((a,i)=>`<div class="glass"><canvas width="140" height="140" data-p="${i}"></canvas><p>${S.favs.includes(i)?'★ ':''}${a[0]}</p><button data-pv="${i}">Preview</button> <button data-sel="${i}" class="${S.anim===i?'sel':''}">${S.anim===i?'Selected':'Select'}</button> <button data-fv="${i}">♥</button></div>`).join('')}
$('#grid').addEventListener('click',e=>{const t=e.target.dataset;if(t.pv!=null){S.photoMode=false;startCharge(+t.pv,true)}
 if(t.sel!=null){S.anim=+t.sel;S.usePhoto=false;save();drawGrid()}
 if(t.fv!=null){const i=+t.fv;S.favs=S.favs.includes(i)?S.favs.filter(x=>x!==i):[...S.favs,i];save();drawGrid()}});
setInterval(()=>{if(!$('#gallery').classList.contains('on'))return;$$('[data-p]').forEach(c=>{const x=c.getContext('2d');x.clearRect(0,0,140,140);draw(x,140,140,performance.now()/1000,B.level??75,ANIMS[c.dataset.p],null)})},60);
// ---- photo
let img=null;const cc=$('#crop'),cx=cc.getContext('2d');
function loadImg(src,cb){const i=new Image();i.onload=()=>cb(i);i.src=src}
function cropDraw(){cx.clearRect(0,0,300,300);if(!img)return;const z=S.zoom,s=Math.max(300/img.width,300/img.height)*z;cx.drawImage(img,150-img.width*s/2+S.px,150-img.height*s/2+S.py,img.width*s,img.height*s)}
$('#file').onchange=e=>{const f=e.target.files[0];if(!f)return;const r=new FileReader();r.onload=()=>loadImg(r.result,i=>{img=i;S.zoom=1;S.px=S.py=0;$('#zoom').value=1;$('#px').value=0;$('#py').value=0;cropDraw()});r.readAsDataURL(f)};
[['zoom','zoom'],['px','px'],['py','py']].forEach(([id,k])=>$('#'+id).oninput=e=>{S[k]=+e.target.value;cropDraw()});
function bakePhoto(){if(!img)return alert('Choose a photo first');const c=document.createElement('canvas');c.width=c.height=720;const x=c.getContext('2d'),k=720/300,s=Math.max(300/img.width,300/img.height)*S.zoom;x.drawImage(img,(150-img.width*s/2+S.px)*k,(150-img.height*s/2+S.py)*k,img.width*s*k,img.height*s*k);S.photo=c.toDataURL('image/jpeg',.85);return true}
$('#savePhoto').onclick=()=>{if(bakePhoto()){S.usePhoto=true;save();loadPhoto();alert('Saved')}};
$('#prevPhoto').onclick=()=>{if(img&&!bakePhoto())return;if(!S.photo)return alert('Choose a photo first');S.usePhoto=true;loadPhoto(()=>startCharge(null,true))};
$('#rmPhoto').onclick=()=>{S.photo=null;S.usePhoto=false;img=null;save();cropDraw()};
let PH=null;function loadPhoto(cb){if(S.photo)loadImg(S.photo,i=>{PH=i;cb&&cb()})}loadPhoto();
$('#layouts').innerHTML=$('#layouts').innerHTML;$$('#layouts button').forEach(b=>b.onclick=()=>{S.layout=b.dataset.l;mark()});
$('#pals').innerHTML=PALS.map((p,i)=>`<button data-pal="${i}">${p[0]}</button>`).join('');$$('#pals button').forEach(b=>b.onclick=()=>{S.pal=+b.dataset.pal;mark()});
function mark(){save();$$('#layouts button').forEach(b=>b.classList.toggle('sel',b.dataset.l===S.layout));$$('#pals button').forEach(b=>b.classList.toggle('sel',+b.dataset.pal===S.pal))}mark();
// ---- settings
['speed','bright'].forEach(k=>{$('#'+k).value=S[k];$('#'+k).oninput=e=>{S[k]=+e.target.value;save()}});
$('#mute').checked=S.mute;$('#mute').onchange=e=>{S.mute=e.target.checked;save()};
$('#wall').onchange=e=>{const f=e.target.files[0];if(!f)return;const r=new FileReader();r.onload=()=>{S.wall=r.result;save();loadWall()};r.readAsDataURL(f)};
$('#clrWall').onclick=()=>{S.wall=null;WL=null;save()};let WL=null;function loadWall(){if(S.wall)loadImg(S.wall,i=>WL=i)}loadWall();
$('#reset').onclick=()=>{if(confirm('Reset all settings?')){localStorage.removeItem('cfx');location.reload()}};
// ---- sound
let AC;function beep(f){if(S.mute)return;try{AC=AC||new AudioContext();const o=AC.createOscillator(),g=AC.createGain();o.frequency.value=f;g.gain.value=.15;o.connect(g);g.connect(AC.destination);o.start();g.gain.exponentialRampToValueAtTime(.001,AC.currentTime+.4);o.stop(AC.currentTime+.4)}catch(e){}}
// ---- full screen charging display
const cv=$('#cv'),ctx=cv.getContext('2d');let raf=0,manual=false,cur=null;
function startCharge(i,m){manual=!!m;S.photoMode=!!(S.usePhoto&&S.photo&&i==null);cur=ANIMS[i!=null?i:S.anim];$('#charge').classList.add('on');beep(520);
 cv.width=innerWidth*devicePixelRatio;cv.height=innerHeight*devicePixelRatio;if(document.documentElement.requestFullscreen)document.documentElement.requestFullscreen().catch(()=>{});
 cancelAnimationFrame(raf);const loop=()=>{const t=performance.now()/1000*S.speed;ctx.setTransform(1,0,0,1,0,0);ctx.fillStyle='#000';ctx.fillRect(0,0,cv.width,cv.height);
  if(WL){ctx.globalAlpha=.4;ctx.drawImage(WL,0,0,cv.width,cv.height);ctx.globalAlpha=1}
  draw(ctx,cv.width,cv.height,t,B.level??75,cur,S.photoMode?PH:null);ctx.fillStyle=`rgba(0,0,0,${1-S.bright})`;ctx.fillRect(0,0,cv.width,cv.height);raf=requestAnimationFrame(loop)};loop()}
function stopCharge(){cancelAnimationFrame(raf);$('#charge').classList.remove('on');if(document.fullscreenElement)document.exitFullscreen()}
$('#close').onclick=stopCharge;$('#btnApply').onclick=()=>startCharge(null,true);
$('#fav').onclick=()=>{S.favs=S.favs.includes(S.anim)?S.favs.filter(x=>x!==S.anim):[...S.favs,S.anim];save();$('#fav').textContent=S.favs.includes(S.anim)?'★':'☆'};
// ---- renderer
function arc(x,cx_,cy,r,pct,cols,w){x.lineWidth=w;x.lineCap='round';x.strokeStyle='#ffffff18';x.beginPath();x.arc(cx_,cy,r,0,7);x.stroke();const g=x.createLinearGradient(cx_-r,cy-r,cx_+r,cy+r);cols.forEach((c,i)=>g.addColorStop(i/(cols.length-1),c));x.strokeStyle=g;x.shadowColor=cols[0];x.shadowBlur=w*1.5;x.beginPath();x.arc(cx_,cy,r,-Math.PI/2,-Math.PI/2+pct/100*Math.PI*2);x.stroke();x.shadowBlur=0}
function bolt(x,X,Y,r,t,col,n){x.strokeStyle=col;x.lineWidth=r*.02;x.shadowColor=col;x.shadowBlur=r*.1;for(let k=0;k<n;k++){const a=t*2+k*6.28/n+Math.sin(t*5+k);let px=X+Math.cos(a)*r,py=Y+Math.sin(a)*r;x.beginPath();x.moveTo(px,py);for(let j=1;j<=6;j++){const rr=r*(1+j*.08),jit=(Math.random()-.5)*r*.15;x.lineTo(X+Math.cos(a)*rr+jit,Y+Math.sin(a)*rr+jit)}x.stroke()}x.shadowBlur=0}
function draw(x,W,H,t,p,A,photo){const [nm,kind,cols]=A;let pc=cols,L=null;const m=Math.min(W,H),X=W/2,Y=H/2;x.save();
 if(photo){L=S.layout;pc=PALS[S.pal][1];const r=m*.28;
  if(L==='B'){const s=Math.max(W/photo.width,H/photo.height);x.drawImage(photo,X-photo.width*s/2,Y-photo.height*s/2,photo.width*s,photo.height*s);const g=x.createLinearGradient(0,H*.5,0,H);g.addColorStop(0,'#0000');g.addColorStop(1,'#000d');x.fillStyle=g;x.fillRect(0,0,W,H);x.fillStyle=pc[1];x.shadowColor=pc[0];x.shadowBlur=m*.05;x.font=`bold ${m*.2}px system-ui`;x.textAlign='center';x.fillText(p+'%',X,H*.88);x.restore();return}
  if(L==='C')bolt(x,X,Y,r,t,pc[0],9);
  arc(x,X,Y,r*1.15,p,pc,m*.025);x.save();x.beginPath();x.arc(X,Y,r,0,7);x.clip();x.drawImage(photo,X-r,Y-r,r*2,r*2);x.restore();
  if(L==='C'){bolt(x,X,Y,r*1.2,t*1.3,pc[2],5)}x.fillStyle='#fff';x.shadowColor=pc[0];x.shadowBlur=20;x.font=`bold ${m*.09}px system-ui`;x.textAlign='center';x.fillText(p+'%',X,Y+r*1.75);x.restore();return}
 x.textAlign='center';x.fillStyle='#fff';
 const txt=(s,y=Y,sz=m*.16)=>{x.shadowColor=cols[0];x.shadowBlur=m*.04;x.font=`bold ${sz}px system-ui`;x.fillText(s,X,y+sz*.35);x.shadowBlur=0};
 if(kind==='ring'||kind==='min'||kind==='rainbow'||kind==='plasma'){const c=kind==='rainbow'?[`hsl(${t*80%360},100%,55%)`,`hsl(${t*80+120},100%,55%)`,`hsl(${t*80+240},100%,55%)`]:cols;arc(x,X,Y,m*.32,p,c,m*.03*(kind==='min'?.4:1));
  if(kind==='plasma'||kind==='rainbow')for(let i=0;i<30;i++){const a=t+i*.9,rr=m*(.2+.1*Math.sin(t*2+i));x.fillStyle=c[i%3];x.globalAlpha=.5;x.beginPath();x.arc(X+Math.cos(a*1.3)*rr,Y+Math.sin(a)*rr,m*.012,0,7);x.fill()}x.globalAlpha=1;txt(p+'%')}
 else if(kind==='fire'){for(let i=0;i<70;i++){const s=(t*.6+i*.137)%1,xx=X+Math.sin(i*7+t)*m*.18*(1-s),yy=Y+m*.3-s*m*.55*(p/100+.3);x.fillStyle=cols[Math.floor(s*3)];x.globalAlpha=1-s;x.beginPath();x.arc(xx,yy,m*.04*(1-s),0,7);x.fill()}x.globalAlpha=1;txt(p+'%',Y+m*.38,m*.12)}
 else if(kind==='water'){const lv=Y+m*.3-p/100*m*.6;x.save();x.beginPath();x.arc(X,Y,m*.3,0,7);x.clip();x.fillStyle=cols[0];x.beginPath();x.moveTo(X-m,Y+m);for(let i=-m;i<=m;i+=8)x.lineTo(X+i,lv+Math.sin(i*.03+t*3)*m*.02);x.lineTo(X+m,Y+m);x.fill();x.restore();x.strokeStyle=cols[1];x.lineWidth=m*.01;x.beginPath();x.arc(X,Y,m*.3,0,7);x.stroke();txt(p+'%')}
 else if(kind==='galaxy'){for(let i=0;i<160;i++){const a=i*2.4+t*.2,rr=(i/160)*m*.5;x.fillStyle=cols[i%3];x.globalAlpha=.3+.7*Math.abs(Math.sin(t+i));x.fillRect(X+Math.cos(a)*rr,Y+Math.sin(a)*rr*.6,3,3)}x.globalAlpha=1;arc(x,X,Y,m*.2,p,cols,m*.015);txt(p+'%',Y,m*.1)}
 else if(kind==='bolt'){bolt(x,X,Y,m*.25,t,cols[0],10);bolt(x,X,Y,m*.2,t*1.5,cols[1],6);txt(p+'%')}
 else if(kind==='cyber'){x.strokeStyle=cols[1]+'66';x.lineWidth=1;for(let i=0;i<20;i++){const o=(i+t*2)%20/20;x.beginPath();x.moveTo(0,H*(.5+o*.5));x.lineTo(W,H*(.5+o*.5));x.stroke();x.beginPath();x.moveTo(X+(i-10)*W*.02,H*.5);x.lineTo(X+(i-10)*W*.1,H);x.stroke()}arc(x,X,Y*.8,m*.22,p,cols,m*.02);txt(p+'%',Y*.8,m*.12)}
 else if(kind==='batt'){const bw=m*.5,bh=m*.26;x.strokeStyle=cols[1];x.lineWidth=m*.012;x.shadowColor=cols[0];x.shadowBlur=20;x.strokeRect(X-bw/2,Y-bh/2,bw,bh);x.fillRect(X+bw/2,Y-bh*.15,m*.02,bh*.3);x.fillStyle=cols[0];x.globalAlpha=.7+.3*Math.sin(t*4);x.fillRect(X-bw/2+6,Y-bh/2+6,(bw-12)*p/100,bh-12);x.globalAlpha=1;x.shadowBlur=0;txt(p+'%',Y+bh,m*.1)}
 else if(kind==='clock'){const d=new Date();txt(d.toTimeString().slice(0,5),Y-m*.1,m*.18);x.font=`${m*.05}px system-ui`;x.fillStyle=cols[0];x.fillText(`⚡ ${p}% charging`,X,Y+m*.12)}
 x.restore()}
// ---- auto launch on charger (native service)
(function(){const st=document.getElementById('settings');if(!st)return;
 const d=document.createElement('div');d.className='glass';d.innerHTML='<b>Auto-launch when charging</b><p id="autoSt" style="font-size:13px;opacity:.8"></p><div class="row"><button id="autoOn" class="pri">Enable</button><button id="autoOff">Disable</button></div>';st.appendChild(d);
 const msg=t=>document.getElementById('autoSt').textContent=t;
 const refresh=async()=>{if(!Plug)return msg('Works only in the installed app.');let o={granted:false};try{o=await Plug.hasOverlay()}catch(e){}msg((S.auto?'Enabled. ':'Disabled. ')+(o.granted?'Overlay permission OK.':'Overlay permission missing: tap Enable and allow "Display over other apps".'))};
 document.getElementById('autoOn').onclick=async()=>{if(!Plug)return;try{const o=await Plug.hasOverlay();if(!o.granted){await Plug.openOverlaySettings();alert('Turn ON "Allow display over other apps" for CHARGE FX, go back, then tap Enable again.');return}await Plug.startAuto();S.auto=true;save();refresh()}catch(e){alert('Error: '+e)}};
 document.getElementById('autoOff').onclick=async()=>{if(!Plug)return;try{await Plug.stopAuto()}catch(e){}S.auto=false;save();refresh()};
 if(Plug&&S.auto)Plug.startAuto().catch(()=>{});refresh()})();
