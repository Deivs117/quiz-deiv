// Quiz: ¿qué tanto me conoces?
{
const A=window.App,$=id=>document.getElementById(id),esc=A.esc;
// Preguntas: [pregunta, respuesta correcta, otras opciones]
const Q=[
 ["¿Cuál es mi comida rápida favorita?","Pizza",["Hamburguesa","Perro caliente","Tacos"]],
 ["¿Cuál es mi género de películas favorito?","Ciencia ficción",["Romance","Musicales","Terror"]],
 ["¿Cuál es mi género de series favorito?","Policiacas",["Ciencia ficción","Romance","Comedia"]],
 ["¿Cuál es mi género de música favorito?","Alternativa",["Rap","Folklore","Salsa"]],
 ["¿Cuál fue el primer apartamento en el que viví?","Cielos",["Aurora","Calatea","Punta del Este"]],
 ["¿Cuál es mi color favorito?","Azul",["Negro","Blanco","Verde"]],
 ["¿Cuál fue mi primer concierto?","Aterciopelados",["Cuarteto de Nos","Eladio Carrión","Kendrick Lamar"]],
 ["¿En qué lugar vomité por primera vez?","Apto Aurora",["Apto Sam","La uni","Apto Punta del Este"]],
 ["¿De qué rodilla me operaron?","Izquierda",["Derecha","De las dos","De ninguna"]],
 ["¿Cuál fue el primer deporte que practiqué?","Fútbol",["Natación","Ciclismo","Voleibol"]],
 ["¿Cuál es mi cerveza favorita?","3 Cordilleras Negra",["3 Cordilleras Rosé","Club Colombia Negra","Yo no tomo"]],
 ["¿De dónde viene el nombre de mi perro, Cisco?","Flash",["Los Vengadores","Tecnología","Internet"]],
 ["¿Qué profesor me hizo llorar más?","Jimmy",["Julián","Martincho","Hp Ferney"]],
 ["¿Dónde canté en público por primera vez?","Técnica Vocal",["Coro","Banda del colegio","Una fiesta"]],
 ["¿Qué disfraz tuve en Halloween el año pasado?","Timmy Turner",["Fight Club","Scooby","Hombre Sombra"]],
 ["¿Qué comida no me gusta?","Atún",["Aguacate","Batata","Zapallo"]],
 ["¿Cómo se llama mi primer proyecto propio?","Tren con alas",["Araña","Alcancía Inteligente","Sally"]]
];
const N=Q.length,KEY='quiz-deiv-v1';
const fresh=()=>({name:'',i:0,ans:Array(N).fill(null),order:null,done:false,shown:false});
let S=A.load(KEY,null);
if(!S||!Array.isArray(S.ans)||S.ans.length!==N)S=fresh();
const ensureOrder=()=>{if(!S.order){const r=A.rng(Date.now());S.order=Q.map(()=>A.shuffle([0,1,2,3],r))}};
ensureOrder();
const save=()=>A.save(KEY,S);
const opts=i=>{const[,ok,bad]=Q[i],all=[ok,...bad];return S.order[i].map(k=>all[k])};
A.enter.reset=()=>{try{localStorage.removeItem(KEY)}catch(_){}S=fresh();ensureOrder();renderAll()};

// carrusel horizontal: inicio, cuestionario, resultado
const rail=()=>$('qrail');
function go(id,smooth=true){const p=$(id);if(!p||p.hidden)return;requestAnimationFrame(()=>rail().scrollTo({left:p.offsetLeft,behavior:smooth&&!A.rm()?'smooth':'auto'}))}
function dots(){
  const ps=A.$$('#qrail > section').filter(p=>!p.hidden),r=rail(),k=Math.round(r.scrollLeft/(r.clientWidth||1));
  $('qdots').innerHTML=ps.length>1?ps.map((_,i)=>`<i class="${i===k?'on':''}"></i>`).join(''):'';
}
$('qrail').addEventListener('scroll',()=>{cancelAnimationFrame(dots.f);dots.f=requestAnimationFrame(dots)},{passive:true});
// en computador: arrastrar con el mouse como en el teléfono
{let x0=0,l0=0,on=false,moved=false;const r=$('qrail');
 r.addEventListener('pointerdown',e=>{if(e.pointerType!=='mouse'||e.button!==0||e.target.closest('button,input,a,label'))return;on=true;moved=false;x0=e.clientX;l0=r.scrollLeft;r.style.scrollSnapType='none'});
 addEventListener('pointermove',e=>{if(!on)return;const d=e.clientX-x0;if(Math.abs(d)>4)moved=true;r.scrollLeft=l0-d});
 addEventListener('pointerup',e=>{if(!on)return;on=false;const d=e.clientX-x0,w=r.clientWidth,k=Math.round(l0/w)+(d<-60?1:d>60?-1:0),ps=A.$$('#qrail > section').filter(p=>!p.hidden),t=ps[Math.max(0,Math.min(ps.length-1,k))];
   r.scrollTo({left:t.offsetLeft,behavior:'smooth'});setTimeout(()=>r.style.scrollSnapType='',450)});
}

// inicio
function renderInicio(){
  const on=!!S.name;
  $('form').hidden=on;$('hi').hidden=!on;
  if(on)$('hi').innerHTML=`Hola, ${esc(S.name)}.<small>${S.done?'Ya terminaste.':'Desliza a la izquierda para responder.'}</small>`;
}
$('form').addEventListener('submit',e=>{
  e.preventDefault();
  const v=$('nm').value.trim();
  if(!v){$('err').textContent='Escribe tu nombre para empezar.';A.shake($('nm'));A.buzz([20,40,20]);$('nm').focus();return}
  $('err').textContent='';S.name=v;save();renderInicio();showJuego(true);
});

// cuestionario
function renderQ(){
  const rev=S.rev!=null,i=rev?S.rev:S.i,cur=S.ans[i];
  $('q').classList.toggle('rev',rev);
  $('q').innerHTML=`<div class="prog">${Q.map((_,k)=>`<i class="${k===i?'now':S.ans[k]!=null?'on':''}"></i>`).join('')}</div>
   <div class="mono">${rev?'repaso · ':''}pregunta ${i+1} de ${N}</div>
   <h2 id="qt">${esc(Q[i][0])}</h2>
   <div class="opts" role="group" aria-labelledby="qt">${opts(i).map((o,k)=>`<button class="opt" data-o="${esc(o)}" aria-pressed="${o===cur}"${rev?' tabindex="-1" data-quiet':''}><span class="b">${'ABCD'[k]}</span>${esc(o)}</button>`).join('')}</div>`;
  $('bk').disabled=i===0;
  $('nx').disabled=!rev&&cur==null;
  $('nx').textContent=i===N-1?(rev?'Listo':'Terminar'):'Siguiente';
  A.stagger(A.$$('.opt',$('q')),{x:24,y:0,step:45,delay:60});
}
function showJuego(scroll){
  const j=$('juego');j.hidden=false;
  const fin=S.done,rev=fin&&S.rev!=null,quiz=!fin||rev;
  j.classList.toggle('fin',fin);
  $('q').hidden=!quiz;$('qfoot').hidden=!quiz;$('wait').hidden=quiz;$('bolaQ').hidden=fin;
  if(quiz)renderQ();
  A.paint(j);
  if(scroll)go('juego');
  dots();
}
$('q').addEventListener('click',e=>{
  const b=e.target.closest('.opt');if(!b||S.rev!=null)return;
  const r=b.getBoundingClientRect();
  S.ans[S.i]=b.dataset.o;save();
  A.$$('.opt',$('q')).forEach(x=>x.setAttribute('aria-pressed',x===b));
  A.pop(b);A.burst(r.left+30,r.top+r.height/2,7,['#FFD60A','#FBFBFB','#1E1E1C']);A.buzz(15);
  $('nx').disabled=false;A.pop($('nx'));
});
function move(k){
  const top=()=>$('juego').scrollTo({top:0,behavior:'smooth'});
  if(S.rev!=null){
    if(k>0&&S.rev===N-1){S.rev=null;save();A.slide($('juego').firstElementChild,1,()=>showJuego(false));top();return}
    S.rev=Math.max(0,Math.min(N-1,S.rev+k));save();A.slide($('q'),k,renderQ);top();return;
  }
  if(k>0&&S.ans[S.i]==null){A.shake($('q').querySelector('.opts'));return}
  if(k>0&&S.i===N-1){
    S.done=true;save();renderInicio();A.buzz([20,60,20]);
    A.slide($('juego').firstElementChild,1,()=>{showJuego(false);A.stagger(A.$$('#wait > *'),{step:90})});top();return;
  }
  S.i=Math.max(0,Math.min(N-1,S.i+k));save();A.slide($('q'),k,renderQ);top();
}
$('q').insertAdjacentHTML('afterend','<div class="foot" id="qfoot"><button class="bk" id="bk">Anterior</button><button class="nx" id="nx" data-burst>Siguiente</button></div>');
$('bk').addEventListener('click',()=>move(-1));
$('nx').addEventListener('click',()=>move(1));
$('rv').addEventListener('click',()=>{S.rev=0;save();A.slide($('juego').firstElementChild,1,()=>showJuego(false));$('juego').scrollTo({top:0,behavior:'smooth'})});

// resultado
const TREE='<svg class="k" viewBox="0 0 24 30" role="img" aria-label="Acierto"><rect x="10" y="22" width="4" height="7" rx="2" fill="#1E1E1C"/><polygon points="12,4 4,13 20,13" fill="#22D3B8" stroke="#22D3B8" stroke-width="3" stroke-linejoin="round"/><polygon points="12,9 2,21 22,21" fill="#22D3B8" stroke="#22D3B8" stroke-width="3" stroke-linejoin="round"/><circle cx="12" cy="3.2" r="2.8" fill="#FFD60A"/><circle cx="9" cy="17" r="1.4" fill="#FF3B2F"/><circle cx="15" cy="12.5" r="1.3" fill="#1F6BFF"/></svg>';
const BOLT='<svg class="k" viewBox="0 0 24 30" role="img" aria-label="Fallo"><polygon points="14,2 5,17 11,17 9,28 19,12 13,12" fill="#FF3B2F" stroke="#FF3B2F" stroke-width="2.5" stroke-linejoin="round"/></svg>';
function renderRes(animate){
  const ok=Q.filter((q,i)=>S.ans[i]===q[1]).length;
  const msg=ok===N?'me conoces mejor que yo.':ok>=10?'eres de los de confianza.':ok>=6?'vas bien, pero falta parche.':'¿seguro que nos conocemos?';
  const R=$('resultado');
  R.innerHTML=`<div class="top"><div class="col"><div class="w" data-w="puntaje"></div>
    <div class="score"><b id="sc">${animate?0:ok}</b><span>de ${N}</span></div>
    <p class="msg">${esc(S.name)}, ${msg}</p></div></div>
   <ul class="list">${Q.map(([q,c],i)=>{const a=S.ans[i],y=a===c;
     return `<li data-y="${y}">${y?TREE:BOLT}<div><q>${esc(q)}</q><small>${y?`Dijiste <b>${esc(a)}</b>`:`Dijiste ${esc(a??'nada')} · era <b>${esc(c)}</b>`}</small></div></li>`}).join('')}</ul>`;
  A.words(R);R.hidden=false;dots();
  if(!animate)return;
  setTimeout(()=>{
    A.countUp($('sc'),ok,1200);
    A.stagger(A.$$('.top .col > *',R),{step:120});
    const lis=A.$$('.list li',R);
    A.stagger(lis,{x:40,y:0,step:80,delay:350});
    if(!A.rm())lis.forEach((li,i)=>{const k=li.querySelector('.k'),d=350+i*80+300;
      if(li.dataset.y==='true')k.animate([{transform:'scale(0) rotate(-30deg)'},{transform:'scale(1.35) rotate(8deg)'},{transform:'scale(1)'}],{duration:600,delay:d,easing:'ease-out',fill:'backwards'});
      else k.animate([{translate:'0 0'},{translate:'-4px 0'},{translate:'4px 0'},{translate:'-3px 0'},{translate:'0 0'}],{duration:360,delay:d});});
  },500);
}
function reveal(){
  A.flash();A.confetti(90);A.buzz([40,60,40,60,140]);
  S.shown=true;save();renderRes(true);
  setTimeout(()=>go('resultado'),250);
}
// la D: solo responde cuando ya terminó, y no da ninguna señal antes
A.holdable($('hold'),{ms:3000,ok:()=>S.done,done:reveal});

function renderAll(){
  renderInicio();
  $('juego').hidden=true;$('resultado').hidden=true;
  if(S.name)showJuego(false);
  if(S.shown)renderRes(false);
}
renderAll();
A.enter.quiz=v=>{A.paint(v);go(S.shown?'resultado':S.name&&!S.done?'juego':'inicio',false);setTimeout(dots,50)};
}
