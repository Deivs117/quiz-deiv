// Núcleo compartido: letras, puntos, vibración, animaciones y navegación entre vistas.
{
const App=window.App={enter:{}};
const G=window.GLYPHS||{},M=window.MONO_D;
const $=App.$=(s,r=document)=>r.querySelector(s);
App.$$=(s,r=document)=>[...r.querySelectorAll(s)];
const RM=matchMedia('(prefers-reduced-motion: reduce)');
App.rm=()=>RM.matches;
App.esc=s=>String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
App.rng=seed=>()=>{seed|=0;seed=seed+0x6D2B79F5|0;let t=Math.imul(seed^seed>>>15,1|seed);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296};
App.shuffle=(arr,r=Math.random)=>{const a=arr.slice();for(let i=a.length-1;i>0;i--){const j=Math.floor(r()*(i+1));[a[i],a[j]]=[a[j],a[i]]}return a};
App.load=(k,d)=>{try{return JSON.parse(localStorage.getItem(k))??d}catch(_){return d}};
App.save=(k,v)=>{try{localStorage.setItem(k,JSON.stringify(v))}catch(_){}};

// letras del cuaderno: altura de x unificada e imperfección leve
App.word=(str,seed=7)=>{
  const r=App.rng(seed);let x=0,lo=0,hi=0;const parts=[];
  for(const ch of str){
    if(ch===' '){x+=230;continue}
    const g=G[ch];if(!g)continue;
    const sc=(g.k==='x'?450/g.h:1)*(1+(r()-.5)*.05);
    const w=g.w*sc,h=g.h*sc,rot=(r()-.5)*2.8,dy=(r()-.5)*20,top=(g.k==='d'?-450:-h)+dy;
    parts.push(`<g transform="translate(${x.toFixed(1)},${top.toFixed(1)}) rotate(${rot.toFixed(2)} ${(w/2).toFixed(1)} ${(h/2).toFixed(1)}) scale(${sc.toFixed(4)})">${g.s}</g>`);
    lo=Math.min(lo,top);hi=Math.max(hi,top+h);x+=w+45;
  }
  const H=hi-lo+40;
  return `<svg class="gw" viewBox="-20 ${(lo-20).toFixed(0)} ${(x-5).toFixed(0)} ${H.toFixed(0)}" style="--h:${(H/450).toFixed(3)}" fill="currentColor" role="img" aria-label="${App.esc(str)}">${parts.join('')}</svg>`;
};
App.words=root=>root.querySelectorAll('[data-w]').forEach((el,i)=>{el.innerHTML=el.dataset.w.split('|').map((l,j)=>App.word(l,11+i*5+j)).join('')});

// sombreado de puntos: luz arriba a la izquierda, base tenue al 22 %
App.stipple=cv=>{
  const W=cv.clientWidth,H=cv.clientHeight;if(!W||!H||cv.dataset.ok)return;cv.dataset.ok=1;
  const dpr=Math.min(devicePixelRatio||1,2);cv.width=W*dpr;cv.height=H*dpr;
  const ctx=cv.getContext('2d'),kind=cv.dataset.shape||'D',r=App.rng(W*7+H);
  let p=new Path2D(),rule='nonzero';
  if(kind==='bola')p.ellipse(W/2,H/2,W/2-2,H/2-2,0,0,Math.PI*2);
  else if(kind==='palo')p.roundRect(2,2,W-4,H-4,Math.min(W,H)/2);
  else{const s=Math.min(W/M.w,H/M.h);p.addPath(new Path2D(M.d),new DOMMatrix().translate((W-M.w*s)/2,(H-M.h*s)/2).scale(s).translate(0,750).scale(.1,-.1));rule='evenodd'}
  ctx.scale(dpr,dpr);ctx.fillStyle=cv.dataset.c;
  ctx.globalAlpha=.22;ctx.fill(p,rule);ctx.globalAlpha=1;
  const n=Math.round(W*H*(kind==='D'?1.6:.55));
  for(let i=0;i<n;i++){
    const x=r()*W,y=r()*H;
    if(!ctx.isPointInPath(p,x*dpr,y*dpr,rule))continue;
    if(r()>.04+.96*(x/W*.55+y/H*.45)**2.2)continue;
    ctx.beginPath();ctx.arc(x,y,.7+r()*.6,0,Math.PI*2);ctx.fill();
  }
};
App.paint=(root=document)=>root.querySelectorAll('canvas.st,canvas.dst').forEach(App.stipple);

// vibración: Android usa vibrate; en iPhone (iOS 18+) un interruptor oculto da un toque háptico
let sw=null;
App.buzz=(p=10)=>{
  try{if(navigator.vibrate){navigator.vibrate(p);return}}catch(_){}
  try{if(!sw){sw=document.createElement('label');sw.setAttribute('aria-hidden','true');sw.style.cssText='position:fixed;left:-99px;top:0;opacity:0;pointer-events:none';sw.innerHTML='<input type="checkbox" switch tabindex="-1">';document.body.appendChild(sw)}sw.click()}catch(_){}
};

// partículas de bolas y palos
const COLS=['#1F6BFF','#FFD60A','#22D3B8','#FF3B2F'];
const piece=(x,y,s,cols,i)=>{const d=document.createElement('i'),palo=Math.random()<.35;d.className='pt';
  d.style.cssText=`left:${x}px;top:${y}px;width:${palo?s*.55:s}px;height:${palo?s*1.9:s}px;background:${cols[i%cols.length]}`;document.body.appendChild(d);return d};
App.burst=(x,y,n=9,cols=COLS)=>{
  if(App.rm())return;
  for(let i=0;i<n;i++){
    const d=piece(x,y,6+Math.random()*8,cols,i),a=Math.random()*Math.PI*2,r=34+Math.random()*56;
    d.animate([{transform:'translate(-50%,-50%) scale(1)',opacity:1},{transform:`translate(calc(-50% + ${(Math.cos(a)*r).toFixed(0)}px),calc(-50% + ${(Math.sin(a)*r).toFixed(0)}px)) scale(.2) rotate(${(Math.random()*400).toFixed(0)}deg)`,opacity:0}],{duration:520+Math.random()*260,easing:'cubic-bezier(.2,.7,.3,1)'}).onfinish=()=>d.remove();
  }
};
App.confetti=(n=80)=>{
  if(App.rm())return;
  const W=innerWidth,H=innerHeight;
  for(let i=0;i<n;i++){
    const d=piece(Math.random()*W,-40,10+Math.random()*12,COLS,i);
    d.animate([{transform:'translate(0,0) rotate(0)'},{transform:`translate(${((Math.random()-.5)*160).toFixed(0)}px,${H+80}px) rotate(${((Math.random()-.5)*900).toFixed(0)}deg)`}],{duration:1700+Math.random()*1500,delay:Math.random()*500,easing:'cubic-bezier(.25,.4,.5,1)',fill:'backwards'}).onfinish=()=>d.remove();
  }
};
App.flash=()=>{if(App.rm())return;const f=document.createElement('div');f.className='flash';document.body.appendChild(f);f.animate([{opacity:.9},{opacity:0}],{duration:600,easing:'ease-out'}).onfinish=()=>f.remove()};
App.shake=(el,a=10)=>{if(App.rm()||!el)return;el.animate([{translate:'0 0'},{translate:`${-a}px 0`},{translate:`${a}px 0`},{translate:`${-a/2}px 0`},{translate:`${a/3}px 0`},{translate:'0 0'}],{duration:420,easing:'ease-out'})};
App.pop=el=>{if(App.rm()||!el)return;el.animate([{transform:'scale(1)'},{transform:'scale(.94)'},{transform:'scale(1.04)'},{transform:'scale(1)'}],{duration:420,easing:'ease-out'})};
App.stagger=(els,{y=26,x=0,step=60,delay=0}={})=>{if(App.rm())return;els.forEach((e,i)=>e.animate([{opacity:0,transform:`translate(${x}px,${y}px)`},{opacity:1,transform:'none'}],{duration:520,delay:delay+i*step,easing:'cubic-bezier(.2,.8,.2,1)',fill:'backwards'}))};
App.slide=async(el,dir,swap)=>{
  if(App.rm()){swap();return}
  await el.animate([{opacity:1,transform:'none'},{opacity:0,transform:`translateX(${-36*dir}px)`}],{duration:150,easing:'ease-in'}).finished;
  swap();
  el.animate([{opacity:0,transform:`translateX(${36*dir}px)`},{opacity:1,transform:'none'}],{duration:340,easing:'cubic-bezier(.2,.8,.2,1)'});
};
App.countUp=(el,to,ms=1100)=>{
  if(App.rm()||!to){el.textContent=to;return}
  const t0=performance.now();let last=-1;
  const f=()=>{const k=Math.min((performance.now()-t0)/ms,1),v=Math.round(to*(1-(1-k)**3));if(v!==last){el.textContent=v;last=v;if(v)App.buzz(6)}if(k<1)requestAnimationFrame(f)};
  requestAnimationFrame(f);
};

// mantener presionado: anillo o barra de progreso, temblor y pulsos de vibración
App.holdable=(el,{ms=5000,ok=()=>true,done})=>{
  const pg=el.querySelector('.pg'),L=440;let t0=0,raf=0,tm=0,beat=0;
  const set=f=>{if(pg)pg.style.strokeDashoffset=L*(1-f);el.style.setProperty('--p',f.toFixed(3))};
  const tick=()=>{if(!t0)return;const f=Math.min((performance.now()-t0)/ms,1);set(f);const b=Math.floor(f*ms/1000);if(b>beat){beat=b;App.buzz(14+b*8)}raf=requestAnimationFrame(tick)};
  const up=()=>{clearTimeout(tm);cancelAnimationFrame(raf);if(t0){t0=0;el.classList.remove('holding');set(0)}};
  el.addEventListener('pointerdown',e=>{
    if(!ok())return;e.preventDefault();try{el.setPointerCapture(e.pointerId)}catch(_){}
    up();t0=performance.now();beat=0;el.classList.add('holding');raf=requestAnimationFrame(tick);
    tm=setTimeout(()=>{t0=0;cancelAnimationFrame(raf);el.classList.remove('holding');set(1);done();setTimeout(()=>set(0),900)},ms);
  });
  ['pointerup','pointercancel','lostpointercapture'].forEach(v=>el.addEventListener(v,up));
  el.addEventListener('contextmenu',e=>e.preventDefault());
};

// reacción global al tocar botones: vibración corta y chispas
document.addEventListener('pointerdown',e=>{
  const b=e.target.closest('button:not(:disabled),.tap');
  if(!b||b.hasAttribute('data-quiet'))return;
  App.buzz(8);
  if(b.hasAttribute('data-burst'))App.burst(e.clientX,e.clientY,b.dataset.burst?+b.dataset.burst:9);
},{passive:true});

// vistas: #quiz, #impostor, #quien; sin nada, el menú
const ROUTES=['menu','quiz','impostor','quien','nunca','probable'];let cur=null;
function route(){
  let r=location.hash.slice(1);
  if(r==='reiniciar'){App.enter.reset?.();history.replaceState(null,'','#quiz');r='quiz'}
  if(!ROUTES.includes(r))r='menu';
  const v=$('#v-'+r);if(!v||v===cur)return;
  const back=r==='menu';
  if(cur)cur.hidden=true;
  v.hidden=false;scrollTo(0,0);cur=v;
  if(!App.rm())v.animate([{opacity:0,transform:`translateX(${back?-48:48}px)`},{opacity:1,transform:'none'}],{duration:420,easing:'cubic-bezier(.2,.8,.2,1)'});
  App.paint(v);
  App.enter[r]?.(v);
}
App.start=()=>{App.words(document);addEventListener('hashchange',route);route();if(document.fonts)document.fonts.ready.then(()=>App.paint())};
}
