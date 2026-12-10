// Impostor: un teléfono que pasa de mano en mano. Todos saben la palabra menos el impostor.
{
const A=window.App,esc=A.esc,V=document.getElementById('v-impostor'),$=s=>V.querySelector(s);
// [palabra, pista para el impostor]
const WORDS={
 comida:[["Arepa","Maíz"],["Bandeja paisa","Plato grande"],["Empanada","Frito"],["Ajiaco","Sopa"],["Tamal","Hoja"],["Buñuelo","Diciembre"],["Natilla","Dulce"],["Sancocho","Olla"],["Lechona","Fiesta de pueblo"],["Obleas","Arequipe"],["Pandebono","Panadería"],["Changua","Desayuno"],["Mango biche","Ácido"],["Salpicón","Fruta"]],
 lugares:[["Cartagena","Murallas"],["Monserrate","Subida"],["Guatapé","Escaleras"],["Caño Cristales","Colores"],["San Andrés","Mar"],["Eje cafetero","Montañas"],["Desierto de la Tatacoa","Calor"],["Transmilenio","Rojo"],["Parque Tayrona","Playa"],["Salento","Palmas"],["Villa de Leyva","Plaza"],["Estadio","Gritos"]],
 fiesta:[["Aguardiente","Anís"],["Vallenato","Acordeón"],["Salsa","Cali"],["Piñata","Palo"],["Hora loca","Disfraces"],["Torta","Velas"],["Tejo","Mecha"],["Chiva rumbera","Bus"],["Karaoke","Micrófono"],["Regalo","Moño"],["Brindis","Copas"],["Serenata","Ventana"]],
 cosas:[["Ruana","Frío"],["Sombrero vueltiao","Cabeza"],["Mochila wayuu","Tejido"],["Chancla","Mamá"],["Tinto","Taza"],["Paraguas","Lluvia"],["Hamaca","Descanso"],["Moto","Casco"],["Telenovela","Noche"],["Guayabera","Camisa"],["Termo","Caliente"],["Lotería","Suerte"]]
};
const CATS={todo:'Todo',comida:'Comida',lugares:'Lugares',fiesta:'Fiesta',cosas:'Cosas'};
const KEY='deiv-impostor-v1';
const st=Object.assign({players:[],imp:1,hint:true,cat:'todo'},A.load(KEY,{}));
const save=()=>A.save(KEY,st);
const used=new Set();let R=null,clock=0;

function step(name){
  A.$$('section',V).forEach(s=>s.hidden=s.dataset.step!==name);
  const s=V.querySelector(`[data-step="${name}"]`);
  scrollTo(0,0);A.paint(s);
  A.stagger(A.$$('.col > *:not(canvas):not(.sh)',s),{step:70});
}

// preparación
function renderSetup(){
  $('#ichips').innerHTML=st.players.map((p,i)=>`<span class="chip">${esc(p)}<button data-i="${i}" aria-label="Quitar a ${esc(p)}" data-quiet><svg viewBox="0 0 14 14"><path d="M3 3l8 8M11 3l-8 8" stroke="currentColor" stroke-width="2.6" stroke-linecap="round"/></svg></button></span>`).join('');
  A.$$('#iimp button',V).forEach(b=>b.setAttribute('aria-pressed',+b.dataset.v===st.imp));
  A.$$('#ihint button',V).forEach(b=>b.setAttribute('aria-pressed',(b.dataset.v==='1')===st.hint));
  $('#icat').innerHTML=Object.entries(CATS).map(([k,v])=>`<button data-v="${k}" aria-pressed="${k===st.cat}">${v}</button>`).join('');
  const n=st.players.length,need=st.imp===2?5:3;
  $('#igo').disabled=n<need;
  $('#inote').textContent=n<need?`${need-n===1?'Falta 1 jugador':`Faltan ${need-n} jugadores`} para ${st.imp===2?'dos impostores':'empezar'}.`:`${n} jugadores, ${st.imp===2?'dos impostores':'un impostor'}.`;
}
function addPlayer(){
  const inp=$('#iname'),v=inp.value.trim().slice(0,20);
  if(!v){A.shake(inp);return}
  if(st.players.some(p=>p.toLowerCase()===v.toLowerCase())){A.shake(inp);A.buzz([20,40,20]);$('#inote').textContent=`${v} ya está en la lista.`;return}
  if(st.players.length>=20)return;
  st.players.push(v);save();inp.value='';renderSetup();inp.focus();
  const c=$('#ichips').lastElementChild;
  if(c&&!A.rm())c.animate([{transform:'scale(.3)',opacity:0},{transform:'scale(1.1)'},{transform:'scale(1)',opacity:1}],{duration:420,easing:'ease-out'});
}
$('#iadd').addEventListener('submit',e=>{e.preventDefault();addPlayer()});
$('#ichips').addEventListener('click',async e=>{
  const b=e.target.closest('button[data-i]');if(!b)return;
  const chip=b.parentElement;A.buzz(10);
  if(!A.rm())await chip.animate([{transform:'scale(1)',opacity:1},{transform:'scale(.2)',opacity:0}],{duration:200,easing:'ease-in'}).finished;
  st.players.splice(+b.dataset.i,1);save();renderSetup();
});
$('#iimp').addEventListener('click',e=>{const b=e.target.closest('button');if(!b)return;st.imp=+b.dataset.v;save();renderSetup()});
$('#ihint').addEventListener('click',e=>{const b=e.target.closest('button');if(!b)return;st.hint=b.dataset.v==='1';save();renderSetup()});
$('#icat').addEventListener('click',e=>{const b=e.target.closest('button');if(!b)return;st.cat=b.dataset.v;save();renderSetup()});

// repartir
function deal(){
  const pool=(st.cat==='todo'?Object.values(WORDS).flat():WORDS[st.cat]).filter(w=>!used.has(w[0]));
  const src=pool.length?pool:(st.cat==='todo'?Object.values(WORDS).flat():WORDS[st.cat]);
  if(!pool.length)used.clear();
  const [word,hint]=src[Math.floor(Math.random()*src.length)];used.add(word);
  const order=A.shuffle(st.players.map((_,i)=>i));
  R={word,hint,imps:new Set(order.slice(0,st.imp)),i:0,seen:false};
  step('pass');renderPass();
}
function renderPass(){
  const n=st.players.length,name=st.players[R.i],imp=R.imps.has(R.i);
  $('#pcount').textContent=`jugador ${R.i+1} de ${n}`;
  $('#pname').textContent=name;
  $('#pback').className='face f2'+(imp?' imp':'');
  $('#pback').innerHTML=imp
    ?`<span class="mono">${esc(name)}, eres el</span><div class="w" data-w="impostor"></div><div class="hint">${st.hint?`Pista: ${esc(R.hint)}`:'Sin pista. Suerte.'}</div>`
    :`<span class="mono">${esc(name)}, tu palabra es</span><div class="big">${esc(R.word)}</div>`;
  A.words($('#pback'));
  R.seen=false;$('#pnext').hidden=true;$('#pnext').textContent=R.i===n-1?'Listo, a jugar':'Listo, pasar el teléfono';
  $('#secret').classList.remove('open');
}
const secret=$('#secret');
const open=e=>{e.preventDefault();try{secret.setPointerCapture(e.pointerId)}catch(_){}secret.classList.add('open');A.buzz(R&&R.imps.has(R.i)?[30,40,30]:15);
  if(!R.seen){R.seen=true;setTimeout(()=>{$('#pnext').hidden=false;A.pop($('#pnext'))},350)}};
const close=()=>secret.classList.remove('open');
secret.addEventListener('pointerdown',open);
['pointerup','pointercancel','lostpointercapture'].forEach(v=>secret.addEventListener(v,close));
secret.addEventListener('contextmenu',e=>e.preventDefault());
$('#pnext').addEventListener('click',()=>{
  close();
  if(R.i<st.players.length-1){R.i++;A.slide($('#pbody'),1,renderPass);A.buzz(10)}
  else startPlay();
});

// juego
function startPlay(){
  const civ=st.players.map((_,i)=>i).filter(i=>!R.imps.has(i)),s=civ[Math.floor(Math.random()*civ.length)];
  $('#first').textContent=st.players[s];
  step('play');
  const t0=Date.now();clearInterval(clock);
  const tk=()=>{const t=Math.floor((Date.now()-t0)/1000);$('#timer').textContent=`${String(Math.floor(t/60)).padStart(2,'0')}:${String(t%60).padStart(2,'0')}`};
  tk();clock=setInterval(tk,1000);
}
A.holdable($('#reveal'),{ms:2000,done:()=>{
  clearInterval(clock);
  const names=[...R.imps].map(i=>st.players[i]);
  $('#rtitle').textContent=names.length>1?'Los impostores eran':'El impostor era';
  $('#rnames').textContent=names.join(' y ');
  $('#rword').textContent=R.word;$('#rhint').textContent=st.hint?R.hint:'Sin pista';
  step('reveal');A.flash();A.confetti(70);A.buzz([40,60,120]);
  if(!A.rm())$('#rnames').animate([{transform:'scale(.4) rotate(-6deg)',opacity:0},{transform:'scale(1.12) rotate(2deg)',opacity:1},{transform:'none'}],{duration:700,delay:200,easing:'ease-out',fill:'backwards'});
}});
$('#igo').addEventListener('click',deal);
$('#again').addEventListener('click',deal);
$('#change').addEventListener('click',()=>{step('setup');renderSetup()});

A.enter.impostor=()=>{clearInterval(clock);renderSetup();step('setup')};
}
