// Quién soy: cada quien en su teléfono. Sin servidor: el mismo código, el mismo número de
// jugadores y un número distinto por persona reparten personajes sin repetirse.
{
const A=window.App,esc=A.esc,V=document.getElementById('v-quien'),$=s=>V.querySelector(s);
// Lista inicial de personajes. Cámbiala por la tuya.
const CHARS=[
 "La señora del tinto en termo","El taxista que sabe de política","El vendedor de minutos","La tía que pregunta por el novio",
 "El costeño que dice ajá","El rolo que siempre tiene frío","El paisa que todo lo vende","El celador del conjunto",
 "El que se cuela en Transmilenio","La abuela de los remedios caseros","El hincha que llora en cada partido","El de la chiva rumbera",
 "La vecina chismosa","El mecánico que dice que es el carburador","El profe que deja tarea el viernes","El influencer de pueblo",
 "El vendedor de aguacates del semáforo","La señora de las empanadas","El tío de los chistes malos","El que baila salsa choque",
 "El que siempre llega tarde","La mamá que dice: en la casa hablamos","El primo que pide prestado","El que vende rifas",
 "El busero con vallenato a todo volumen","El que no suelta el micrófono en el karaoke","El estudiante en semana de parciales","El de la tienda que fía",
 "El ciclista de domingo","La reina del reinado del pueblo","El guía turístico de Cartagena","El cafetero con su mula"
];
const KEY='deiv-quien-v1';
const st=Object.assign({code:'',total:6,num:1,round:1},A.load(KEY,{}));
const save=()=>A.save(KEY,st);
const BGS=[['#1F6BFF','#FBFBFB'],['#FF3B2F','#FBFBFB'],['#22D3B8','#1E1E1C'],['#FBFBFB','#1E1E1C']];
let timers=[];

const seedOf=s=>{let h=2166136261;for(const c of String(s))h=Math.imul(h^c.charCodeAt(0),16777619);return h>>>0};
// un solo mazo por código; cada ronda toma el siguiente bloque, así no se repite hasta agotar la lista
function charFor(){
  const deck=A.shuffle(CHARS,A.rng(seedOf(st.code)));
  return deck[((st.round-1)*st.total+(st.num-1))%deck.length];
}

function step(name){
  A.$$('section',V).forEach(s=>s.hidden=s.dataset.step!==name);
  const s=V.querySelector(`[data-step="${name}"]`);scrollTo(0,0);A.paint(s);
  return s;
}
function renderSetup(){
  $('#qcode').value=st.code;$('#qtotal').textContent=st.total;$('#qnum').textContent=st.num;
  $('#qround').textContent=st.round>1?`Vas en la ronda ${st.round}.`:'';
  $('#qreset').hidden=st.round<=1;
  $('#qgo').disabled=!st.code;
  $('#qwarn').textContent=st.total>CHARS.length?`Hay ${CHARS.length} personajes; con más jugadores se repiten.`:'';
}
$('#qcode').addEventListener('input',e=>{const v=e.target.value.replace(/\D/g,'').slice(0,4);e.target.value=v;if(v!==st.code){st.code=v;st.round=1}save();renderSetup()});
$('#qnew').addEventListener('click',()=>{
  const v=String(Math.floor(1000+Math.random()*9000));st.code=v;st.round=1;save();
  const inp=$('#qcode');let k=0;
  if(A.rm()){renderSetup();return}
  const roll=setInterval(()=>{inp.value=String(Math.floor(1000+Math.random()*9000));if(++k>9){clearInterval(roll);renderSetup();A.pop(inp);A.buzz(20)}},45);
});
V.addEventListener('click',e=>{
  const b=e.target.closest('[data-st]');if(!b)return;
  const [f,d]=b.dataset.st.split(':'),dv=+d;
  if(f==='total')st.total=Math.max(2,Math.min(30,st.total+dv));
  if(f==='num')st.num=Math.max(1,Math.min(30,st.num+dv));
  if(st.num>st.total)st.num=st.total;
  save();renderSetup();A.pop(b.parentElement.querySelector('b'));
});
$('#qreset').addEventListener('click',()=>{st.round=1;save();renderSetup()});

function countdown(){
  timers.forEach(clearTimeout);timers=[];
  step('count');
  const el=$('#cd');let n=3;
  const show=()=>{el.textContent=n;A.buzz(n?25:[40,30,40]);
    if(!A.rm())el.animate([{transform:'scale(.3)',opacity:0},{transform:'scale(1.15)',opacity:1},{transform:'scale(1)'}],{duration:450,easing:'ease-out'})};
  show();
  for(let k=1;k<=3;k++)timers.push(setTimeout(()=>{n=3-k;if(n>0)show();else reveal()},k*1000));
}
function reveal(){
  const [bg,fg]=BGS[(st.round-1)%BGS.length];
  const s=step('show');s.style.background=bg;s.style.color=fg;
  $('#cname').textContent=charFor();
  $('#cmeta').textContent=`código ${st.code} · ronda ${st.round} · jugador ${st.num} de ${st.total}`;
  A.buzz([30,40,60]);
  if(!A.rm())$('#cname').animate([{transform:'scale(.6) rotate(-4deg)',opacity:0},{transform:'scale(1.06)',opacity:1},{transform:'none'}],{duration:600,easing:'ease-out'});
}
function finish(won){
  const s=step('after');
  $('#aname').textContent=charFor();
  $('#atitle').textContent=won?'Bien. Eras':'Casi. Eras';
  if(won){A.confetti(60);A.buzz([30,50,30,50,100])}else{A.shake($('#aname'),14);A.buzz([60,40,60])}
  A.stagger(A.$$('.col > *',s),{step:80});
}
$('#qgo').addEventListener('click',()=>{if(!st.code){A.shake($('#qcode'));return}countdown()});
$('#won').addEventListener('click',()=>finish(true));
$('#lost').addEventListener('click',()=>finish(false));
$('#nextr').addEventListener('click',()=>{st.round++;save();countdown()});
$('#tosetup').addEventListener('click',()=>{renderSetup();step('setup')});

A.enter.quien=()=>{timers.forEach(clearTimeout);renderSetup();const s=step('setup');A.stagger(A.$$('.col > *',s),{step:60})};
}
