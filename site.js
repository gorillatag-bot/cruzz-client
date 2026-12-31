'use strict';
{
const $=id=>document.getElementById(id);
const calm=matchMedia('(prefers-reduced-motion: reduce)');
const make=(tag,cls,text)=>{const e=document.createElement(tag);if(cls)e.className=cls;if(text)e.textContent=text;return e};
const seen=(el,run,margin='0px')=>{const o=new IntersectionObserver(l=>l.forEach(x=>run(x.isIntersecting)),{rootMargin:margin});o.observe(el)};
const EASE='cubic-bezier(.2,.75,.25,1)';

/* Header, download details */
const header=$('top'),nav=$('nav'),burger=$('burger');
const menu=open=>{nav.classList.toggle('open',open);burger.setAttribute('aria-expanded',open)};
burger.onclick=()=>menu(!nav.classList.contains('open'));
nav.onclick=()=>menu(false);
addEventListener('keydown',e=>{if(e.key==='Escape')menu(false)});
if(window.RELEASE)document.querySelectorAll('[data-r]').forEach(e=>e.textContent=RELEASE[e.dataset.r]);
$('notWindows').hidden=/Windows NT/.test(navigator.userAgent);

/* The hero menu lies back, then stands up as you scroll */
const tilt=$('tilt');
let waiting=false;
const scrolled=()=>{
 waiting=false;header.classList.toggle('solid',scrollY>30||nav.classList.contains('open'));
 if(!calm.matches){const r=tilt.getBoundingClientRect(),h=innerHeight;tilt.style.setProperty('--flat',Math.max(0,Math.min(1,(h*.86-r.top)/(h*.62))).toFixed(3))}
};
addEventListener('scroll',()=>{if(!waiting){waiting=true;requestAnimationFrame(scrolled)}},{passive:true});
addEventListener('resize',scrolled);scrolled();

/* Slides one picture over another */
const wipe=(img,ms,right=true)=>img.animate([{clipPath:right?'inset(0 0 0 100%)':'inset(0 100% 0 0)'},{clipPath:'inset(0 0 0 0)'}],{duration:calm.matches?1:ms,easing:EASE,fill:'forwards'});
{
 const box=$('heroSkies'),all=[...box.children];let at=0,shown=true,turn=1;
 seen(box,v=>shown=v);
 setInterval(()=>{
  if(!shown||document.hidden||calm.matches)return;
  at=(at+1)%all.length;const img=all[at];if(!img.complete)return;
  img.style.zIndex=turn++;box.style.setProperty('--z',turn);wipe(img,1500);
 },7000);
}

/* Sections slide in */
document.querySelectorAll('.slide').forEach(e=>seen(e,v=>{if(v)e.classList.add('in')},'0px 0px -6% 0px'));
document.querySelectorAll('main section[id]').forEach(s=>seen(s,v=>nav.querySelector(`[href="#${s.id}"]`)?.classList.toggle('now',v),'-45% 0px -50% 0px'));

/* Arrow keys move along any row of tabs */
const roving=row=>row.addEventListener('keydown',e=>{
 const step={ArrowRight:1,ArrowLeft:-1}[e.key];if(!step)return;
 const all=[...row.querySelectorAll('button')],next=all[(all.indexOf(document.activeElement)+step+all.length)%all.length];
 e.preventDefault();next.focus();next.click();
});

/* Feature slider */
{
 const track=$('track'),box=$('carousel'),tabs=$('tabs'),caption=$('caption'),all=[...track.children];
 let at=-1,timer=0,visible=false,hold=null,stopped=false;
 const bar=make('i');
 const buttons=all.map((f,i)=>{const b=make('button','',f.dataset.tab);b.setAttribute('role','tab');b.onclick=()=>{stopped=true;go(i)};tabs.append(b);return b});
 tabs.append(bar);roving(tabs);
 const mark=()=>{const b=buttons[at];bar.style.transform=`translateX(${b.offsetLeft}px) scaleX(${b.offsetWidth})`};
 function go(i){
  i=(i+all.length)%all.length;if(i===at)return;
  const way=i>at?1:-1,first=at<0;at=i;track.style.setProperty('--at',i);
  all.forEach((f,k)=>{f.classList.toggle('now',k===i);f.setAttribute('aria-hidden',k!==i)});
  buttons.forEach((b,k)=>{b.setAttribute('aria-selected',k===i);b.tabIndex=k===i?0:-1});mark();
  tabs.scrollTo({left:buttons[i].offsetLeft-tabs.clientWidth/2+buttons[i].offsetWidth/2,behavior:first?'auto':'smooth'});
  const text=all[i].querySelector('figcaption'),title=make('b','',text.querySelector('b').textContent),body=make('p','',text.lastChild.textContent);
  caption.replaceChildren(title,body);
  if(!first&&!calm.matches)[title,body].forEach((e,k)=>e.animate([{opacity:0,transform:`translateX(${way*50}px)`},{opacity:1,transform:'none'}],{duration:480,delay:k*70,easing:EASE,fill:'backwards'}));
 }
 box.querySelector('.left').onclick=()=>{stopped=true;go(at-1)};
 box.querySelector('.right').onclick=()=>{stopped=true;go(at+1)};
 track.addEventListener('pointerdown',e=>{if(e.button)return;hold={x:e.clientX,d:0};track.setPointerCapture(e.pointerId)});
 track.addEventListener('pointermove',e=>{if(!hold)return;hold.d=e.clientX-hold.x;track.classList.add('held');track.style.setProperty('--drag',hold.d+'px')});
 const drop=()=>{if(!hold)return;const d=hold.d;hold=null;track.classList.remove('held');track.style.setProperty('--drag','0px');if(Math.abs(d)>60){stopped=true;go(Math.max(0,Math.min(all.length-1,at+(d<0?1:-1))))}};
 track.addEventListener('pointerup',drop);track.addEventListener('pointercancel',drop);
 track.addEventListener('dragstart',e=>e.preventDefault());
 let over=false;box.onmouseenter=()=>over=true;box.onmouseleave=()=>over=false;
 seen(box,v=>visible=v,'-20% 0px');
 seen(box,v=>{if(v)track.querySelectorAll('img').forEach(i=>i.loading='eager')},'600px 0px');
 timer=setInterval(()=>{if(visible&&!over&&!hold&&!stopped&&!calm.matches&&!document.hidden)go(at+1)},5500);
 addEventListener('resize',mark);document.fonts?.ready.then(mark);go(0);
}

/* Modules */
const icon=(i,size)=>{const e=make('span','icon');e.style.backgroundPosition=`-${i%12*size}px -${Math.floor(i/12)*size}px`;return e};
{
 const belts=[$('belt1'),$('belt2')];
 belts.forEach((belt,row)=>{
  const half=make('div');
  MODULES.forEach(([name],i)=>{if(i%2!==row)return;const c=make('div',(i*7+row)%5<3?'bubble on':'bubble'),glass=make('i');glass.append(icon(i,44));c.append(glass,make('span','',name));half.append(c)});
  belt.append(half,half.cloneNode(true));
 });
 const names={2:'Performance',3:'Visuals',4:'HUD',5:'Utility',6:'Quality of Life',7:'Exclusive'};
 const row=$('groups'),list=$('list'),ids=Object.keys(names);let at=-1;
 const pick=k=>{
  if(k===at)return;const way=k>at?1:-1,first=at<0;at=k;
  [...row.children].forEach((b,i)=>{b.setAttribute('aria-selected',i===k);b.tabIndex=i===k?0:-1});
  const fill=()=>{
   list.replaceChildren(...MODULES.flatMap(([name,group,about],i)=>{if(group!=ids[k])return [];const li=make('li'),text=make('div');text.append(make('b','',name),about);li.append(icon(i,34),text);return [li]}));
   list.setAttribute('aria-label',names[ids[k]]+' modules');
   if(!first&&!calm.matches)[...list.children].forEach((li,i)=>li.animate([{opacity:0,transform:`translateX(${way*70}px)`},{opacity:1,transform:'none'}],{duration:420,delay:i*16,easing:EASE,fill:'backwards'}));
  };
  if(first||calm.matches)fill();
  else{list.animate([{opacity:1,transform:'none'},{opacity:0,transform:`translateX(${-way*50}px)`}],{duration:140,easing:'ease-in'});setTimeout(()=>{if(at===k)fill()},120)}
 };
 ids.forEach((g,k)=>{const b=make('button','',names[g]);b.setAttribute('role','tab');b.append(make('small','',String(MODULES.filter(m=>m[1]==g).length)));b.onclick=()=>pick(k);row.append(b)});
 roving(row);pick(0);
 const show={'FPS Booster':0,'Dynamic FPS':0,'Entity Culling':0,'Particle Limiter':0,'Memory Monitor':0};
 MODULES.forEach(([name,,about],i)=>{if(!(name in show))return;const li=make('li','slide');li.append(icon(i,44),make('b','',name),about);$('perf').append(li);seen(li,v=>{if(v)li.classList.add('in')})});
}

/* Skies */
{
 const stage=$('stage'),row=$('skyChoices'),kinds=[['off','Normal'],['sunset','Sunset'],['aurora','Aurora'],['galaxy','Galaxy'],['candy','Candy']];
 let at=0,mine=false,shown=false;
 const pick=async(k,byHand)=>{
  if(byHand)mine=true;if(k===at)return;
  const way=k>at,img=make('img');img.src=`sky-${kinds[k][0]}.jpg`;img.alt=`The same hill with the ${kinds[k][1]} sky`;
  at=k;[...row.children].forEach((b,i)=>b.setAttribute('aria-pressed',i===k));
  try{await img.decode()}catch{}
  if(at!==k)return;
  stage.append(img);wipe(img,800,way);
  setTimeout(()=>{while(img.previousSibling)img.previousSibling.remove()},850);
 };
 kinds.forEach(([,name],k)=>{const b=make('button','',name);b.setAttribute('aria-pressed',k===0);b.onclick=()=>pick(k,true);row.append(b)});
 roving(row);seen(stage,v=>shown=v,'-25% 0px');
 setInterval(()=>{if(shown&&!mine&&!calm.matches&&!document.hidden)pick((at+1)%kinds.length)},3400);
 const mix=$('mix');mix.oninput=()=>$('compare').style.setProperty('--at',mix.value+'%');
}

/* Turning character */
{
 const box=$('spin'),img=box.querySelector('img'),frames=[],N=24;let at=0,hold=null,near=false,mine=false;
 const show=v=>{at=(v%N+N)%N;const k=Math.floor(at);if(frames[k]?.complete)img.src=frames[k].src;box.setAttribute('aria-valuenow',k)};
 seen(box,v=>{near=v;if(v&&!frames.length)for(let i=0;i<N;i++){frames[i]=new Image();frames[i].src=`spin-${String(i).padStart(2,'0')}.jpg`}},'500px 0px');
 let last=0;const roll=t=>{const d=Math.min(.1,(t-last)/1000);last=t;if(near&&!mine&&!hold&&!calm.matches)show(at+d*4);requestAnimationFrame(roll)};requestAnimationFrame(roll);
 box.onpointerdown=e=>{hold={x:e.clientX,at};mine=true;box.classList.add('used');box.setPointerCapture(e.pointerId)};
 box.onpointermove=e=>{if(hold)show(hold.at+(e.clientX-hold.x)/box.clientWidth*N)};
 box.onpointerup=box.onpointercancel=()=>hold=null;
 box.onkeydown=e=>{const s={ArrowRight:1,ArrowLeft:-1}[e.key];if(s){e.preventDefault();mine=true;box.classList.add('used');show(at+s)}};
}

/* Emotes and wallpapers */
['Wheel','Wave','Clap','Cheer','Bow','Salute','Facepalm','Sit'].forEach((n,k)=>{const f=make('figure'),i=make('img');i.src=`emote-${n.toLowerCase()}.jpg`;i.alt=k?`Character doing the ${n} emote`:'The emote wheel: eight bubbles around an axolotl';i.loading='lazy';f.append(i,make('figcaption','',k?n:'Press B'));$('film').append(f)});
{
 const half=make('div');
 'camp mounts nether sky freeze copper spring warden chaos boat trials tiny swamp caves garden wild axo biomes bee'.split(' ').forEach(n=>{const i=make('img');i.src=`wall-${n}.jpg`;i.alt='';i.decoding='async';half.append(i)});
 const belt=$('belt3');seen($('wallpapers'),v=>{if(v&&!belt.children.length)belt.append(half,half.cloneNode(true))},'700px 0px');
}
}
