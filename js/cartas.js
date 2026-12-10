// Mazo de cartas reutilizable: carta grande que se lanza con el dedo, selector de mazo y contador.
{
const A=window.App;
A.deckGame=({id,decks,pre,colors})=>{
  const V=document.getElementById('v-'+id),$=s=>V.querySelector(s);
  const card=$('.dcard'),txt=$('.dtxt'),num=$('.dnum'),seg=$('.dseg'),btn=$('.dnext');
  const keys=Object.keys(decks);
  let level=keys[0],order=[],i=0,busy=false,n=0;
  $('.dpre').textContent=pre;
  seg.hidden=keys.length<2;
  seg.innerHTML=keys.map(k=>`<button data-v="${k}">${A.esc(decks[k].label)}</button>`).join('');
  const reshuffle=()=>{order=A.shuffle(decks[level].items);i=0};
  function paint(){
    const [bg,fg]=colors[n%colors.length];
    card.style.background=bg;card.style.color=fg;
    txt.textContent=order[i];
    num.textContent=`${i+1} de ${order.length}`;
    A.$$('button',seg).forEach(b=>b.setAttribute('aria-pressed',b.dataset.v===level));
  }
  async function next(dir=1,from=''){
    if(busy)return;busy=true;n++;
    A.buzz(12);
    if(!A.rm())await card.animate([{transform:from||'none',opacity:1},{transform:`translateX(${dir*120}vw) rotate(${dir*28}deg)`,opacity:.6}],{duration:320,easing:'cubic-bezier(.4,0,.8,.6)'}).finished;
    card.style.transform='';
    i++;if(i>=order.length){reshuffle();A.confetti(30)}
    paint();
    if(!A.rm())await card.animate([{transform:'translateY(40px) scale(.86) rotate(-3deg)',opacity:0},{transform:'translateY(-6px) scale(1.02)',opacity:1},{transform:'none'}],{duration:460,easing:'ease-out'}).finished;
    busy=false;
  }
  // arrastrar la carta
  let sx=0,dx=0,drag=false;
  card.addEventListener('pointerdown',e=>{if(busy)return;drag=true;sx=e.clientX;dx=0;try{card.setPointerCapture(e.pointerId)}catch(_){}card.style.transition='none'});
  card.addEventListener('pointermove',e=>{if(!drag)return;dx=e.clientX-sx;card.style.transform=`translateX(${dx}px) rotate(${dx/16}deg)`});
  const end=()=>{if(!drag)return;drag=false;card.style.transition='';
    if(Math.abs(dx)>80)next(Math.sign(dx),card.style.transform);
    else{card.style.transform='';if(Math.abs(dx)<6)A.pop(card)}};
  ['pointerup','pointercancel','lostpointercapture'].forEach(v=>card.addEventListener(v,end));
  btn.addEventListener('click',()=>next(1));
  seg.addEventListener('click',e=>{const b=e.target.closest('button');if(!b||b.dataset.v===level)return;level=b.dataset.v;reshuffle();n++;paint();A.pop(card)});
  reshuffle();paint();
  A.enter[id]=()=>{A.stagger(A.$$('.col > *:not(canvas):not(.sh)',V),{step:70})};
};
}
