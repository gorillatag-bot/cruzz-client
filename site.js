'use strict';
const $=id=>document.getElementById(id);
const all=selector=>Array.from(document.querySelectorAll(selector));
const reduced=matchMedia('(prefers-reduced-motion: reduce)');
function htmlIcon(name){
  return '<svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">'+icons[name]+'</svg>';
}
function button(label,action){
  const btn=document.createElement('button');
  btn.textContent=label;btn.onclick=action;return btn;
}
function select(group,index){
  [...group.children].forEach((el,i)=>el.setAttribute('aria-pressed',i===index));
}
function group(id,labels,fn){
  const target=$(id);
  const pick=i=>{select(target,i);fn(i)};
  labels.forEach((label,i)=>target.append(button(label,()=>pick(i))));
  pick(0);
}
all('[data-i]').forEach(i=>i.innerHTML=htmlIcon(i.dataset.i));
all('[data-r]').forEach(el=>el.textContent=RELEASE[el.dataset.r]);

// Navigation and links from earlier releases.
const menu=document.querySelector('.burger');
function mobileMenu(open){
  $('links').classList.toggle('open',open);
  menu.setAttribute('aria-expanded',open);
  menu.innerHTML=htmlIcon(open?'X':'Menu');
}
menu.onclick=()=>mobileMenu(!$('links').classList.contains('open'));
document.addEventListener('click',e=>{if(!e.composedPath().includes(menu)&&$('links').classList.contains('open'))mobileMenu(false)});
const links=all('nav a,.topActions a[href="#download"]');
function markPage(){
  const top=a=>document.querySelector(a.hash).getBoundingClientRect().top;
  const at=links.filter(a=>top(a)<innerHeight*.38).sort((a,b)=>top(b)-top(a))[0]||links[0];
  for(const a of links){
    a.classList.toggle('active',a===at);
    if(a===at)a.setAttribute('aria-current','location');else a.removeAttribute('aria-current');
  }
}
const redirect={'#install':'download','#questions':'faq','#features':'showcase','#performance':'modules','#wallpapers':'visuals'};
function follow(){if(redirect[location.hash])location.replace('#'+redirect[location.hash]);markPage()}
addEventListener('scroll',markPage,{passive:true});addEventListener('hashchange',follow);addEventListener('load',follow);

// Each gallery entry has its original image, a title and a caption.
const shot=(file,title,caption)=>['view-'+file+'.png',title,caption];
const studio=shot('studio','Cruzz Studio','Rotate your character and preview hats, axolotls, wings, capes and backpacks.');
const replay=[
  shot('library','Replay library','Browse recordings by world or server, then choose a take to edit.'),
  shot('path','Camera paths','Press K to set a keyframe. The curve shows where your camera will travel.'),
  shot('title','Clip titles','Add a title and position it at the top, center or bottom of your shot.'),
  shot('export','Video export','Choose your resolution, frame rate, speed and quality. Exports are silent.'),
  shot('shortcuts','Keyboard shortcuts','Press ? in the editor to see camera controls and timeline shortcuts.')
];
const setup=[
  shot('welcome','Welcome','Close Minecraft and the Minecraft Launcher before starting setup.'),
  shot('progress','Installation','Let setup finish adding Fabric, Fabric API and Cruzz Client.'),
  shot('ready','Ready to play','Choose the Cruzz Client profile in the Minecraft Launcher.'),
  shot('launcher','Windows app','Read the latest updates or open the Minecraft Launcher.'),
  shot('installing','Fabric API','The progress bar shows which component is being installed.')
];
const gallery=[
  studio,
  [replay[1][0],'Replay editor',replay[1][2]],
  shot('snow','Main menu','Pick a wallpaper and visit the campfire with your own player skin.'),
  shot('pause','Pause menu','Open your modules or edit your HUD without leaving the world.'),
  shot('profiles','Profiles','Copy your layout to a new profile before trying a different setup.'),
  shot('servers','Multiplayer','Manage your servers and rejoin the last one you visited.'),
  shot('general','General settings','Control HUD visibility, menu styling, updates and spoken answers.'),
  setup[4],
  shot('modules','Module menu','Open the menu with Right Shift. Select a card to toggle the module, or its name to adjust settings.')
];
let active=0,lightIndex=0,collection=[];
const modal=$('preview');
const cycle=(n,list)=>(n+list.length)%list.length;
function large(n){
  lightIndex=cycle(n,collection);
  const [url,title,caption]=collection[lightIndex];
  $('large').src=url;$('large').alt=title;$('shotTitle').textContent=title;
  $('description').textContent=caption;
  $('number').textContent=(lightIndex+1)+' / '+collection.length;
}
function enlarge(list,index=0){
  collection=list;large(index);modal.showModal();$('close').focus({preventScroll:true});
}
$('close').onclick=()=>modal.close();
modal.onclick=e=>{
  const box=modal.getBoundingClientRect();
  if(e.clientX<box.left||e.clientX>box.right||e.clientY<box.top||e.clientY>box.bottom)modal.close();
};
$('before').onclick=()=>large(lightIndex-1);$('after').onclick=()=>large(lightIndex+1);
modal.onclose=()=>{if(collection===gallery)slide(lightIndex)};
function swipe(el,fn){
  let start;
  el.addEventListener('touchstart',e=>start=e.touches[0],{passive:true});
  el.addEventListener('touchend',e=>{
    if(!start)return;
    const end=e.changedTouches[0],dx=start.clientX-end.clientX,dy=start.clientY-end.clientY;
    if(Math.abs(dx)>45&&Math.abs(dx)>Math.abs(dy)){if(e.cancelable)e.preventDefault();fn(Math.sign(dx))}
    start=null;
  },{passive:false});
}
swipe($('large'),d=>large(lightIndex+d));
swipe($('gallery'),d=>slide(active+d));
function slide(n){
  active=cycle(n,gallery);
  const focusSlide=document.activeElement?.classList.contains('slide');
  [...$('gallery').children].forEach((item,i)=>{
    const position=cycle(i-active,gallery);
    const state=position===0?'main':position===1?'right':position===gallery.length-1?'left':'';
    item.className='slide '+state;
    item.tabIndex=position===0?0:-1;
    item.setAttribute('aria-label',(position?'Show ':'Enlarge ')+gallery[i][1]);
    if(state&& !item.firstChild.hasAttribute('src'))item.firstChild.src=gallery[i][0];
  });
  if(focusSlide)$('gallery').children[active].focus({preventScroll:true});
  $('slideName').textContent=gallery[active][1];select($('dots'),active);
}
gallery.forEach(([,title],i)=>{
  const el=button('',()=>i===active?enlarge(gallery,i):slide(i));
  el.innerHTML='<img alt="" draggable="false"><i>'+htmlIcon('Maximize2')+'</i>';
  $('gallery').append(el);
  const dot=button('',()=>slide(i));dot.setAttribute('aria-label',title);dot.title=title;$('dots').append(dot);
});
slide(0);
$('prev').onclick=()=>slide(active-1);$('next').onclick=()=>slide(active+1);
$('guide').onclick=()=>enlarge(setup);
$('openStudio').onclick=()=>enlarge(gallery);
document.addEventListener('keydown',e=>{
  if(e.key==='Escape'&&$('links').classList.contains('open')){mobileMenu(false);menu.focus()}
  if(e.ctrlKey||e.altKey||e.metaKey)return;
  if(e.key==='/'&&!modal.open&&e.target.tagName!=='INPUT'){e.preventDefault();$('query').focus();$('modules').scrollIntoView()}
  const step=e.key==='ArrowLeft'?-1:e.key==='ArrowRight'?1:0;
  if(step&&modal.open){e.preventDefault();large(lightIndex+step)}
  else if(step&&$('showcase').contains(e.target)){e.preventDefault();slide(active+step)}
});

// The 12-column icon sheet comes from the same build as the module list.
const names=['All','Performance','Visuals','HUD','Utility','Quality of Life','Exclusive'];
let category=0,expanded=false;
const normalize=s=>s.toLowerCase().replace(/[^a-z0-9]/g,'');
function renderModules(){
  const q=normalize($('query').value);
  const matches=MODULES.map(([title,group,description],i)=>({title,group,description,i}))
    .filter(m=>normalize(m.title+' '+m.description).includes(q));
  const chosen=matches.filter(m=>!category||m.group===category+1);
  const visible=chosen.slice(0,expanded?chosen.length:9);
  [...$('groups').children].forEach((node,i)=>{
    node.innerHTML=names[i]+'<span>'+matches.filter(m=>!i||m.group===i+1).length+'</span>';
  });
  $('catalog').replaceChildren(...visible.map(m=>{
    const li=document.createElement('li');
    li.innerHTML='<div class="symbol" aria-hidden="true"></div><div><h3></h3><p></p></div>';
    li.querySelector('h3').textContent=m.title;li.querySelector('p').textContent=m.description;
    li.firstChild.style.backgroundPosition=(-11-(m.i%12)*62)+'px '+(-1-Math.floor(m.i/12)*56)+'px';
    return li;
  }));
  if(!chosen.length)$('catalog').innerHTML='<li class="empty">No matching modules. Try a different name or category.</li>';
  $('count').textContent=visible.length+' of '+chosen.length+' modules';
  $('more').hidden=chosen.length>0&&chosen.length<=9;
  $('more').textContent=!chosen.length?'Clear filters':expanded?'Show fewer':'Show all '+chosen.length;
}
group('groups',names,i=>{category=i;expanded=false;renderModules()});
$('query').oninput=()=>{expanded=false;renderModules()};
$('more').onclick=()=>{
  if(!$('catalog').querySelector('.empty')){
    expanded=!expanded;renderModules();
    if(!expanded)$('modules').scrollIntoView();
  }else{$('query').value='';$('groups').firstChild.click();$('query').focus()}
};

// A 24-frame turntable from actual in-game captures.
const spin=$('spin'),frames=Array.from({length:24},(_,i)=>'spin-'+String(i).padStart(2,'0')+'.jpg');
let frame=0,drag=null;
function rotate(n){
  frame=cycle(n,frames);
  spin.firstElementChild.src=frames[frame];
  spin.setAttribute('aria-valuenow',frame);
  spin.setAttribute('aria-valuetext',frame*15+' degrees');
}
const preload=new IntersectionObserver(entries=>{
  if(entries.some(x=>x.isIntersecting)){frames.forEach(file=>{new Image().src=file});preload.disconnect()}
},{rootMargin:'300px'});
preload.observe(spin);
spin.onpointerdown=e=>{drag={x:e.clientX,at:frame};spin.setPointerCapture(e.pointerId)};
spin.onpointermove=e=>{if(drag)rotate(drag.at+Math.round((e.clientX-drag.x)*24/spin.clientWidth))};
spin.onlostpointercapture=()=>drag=null;
spin.onkeydown=e=>{
  if(['ArrowLeft','ArrowRight','Home','End'].includes(e.key)){
    e.preventDefault();rotate(e.key==='Home'?0:e.key==='End'?23:frame+(e.key==='ArrowLeft'?-1:1));
  }
};
$('turnLeft').onclick=()=>rotate(frame-1);$('turnRight').onclick=()=>rotate(frame+1);
const wardrobe=[
  ['Axolotls','Five axolotl hats','Basic, Blue, Strawberry, Golden and Midnight. Golden is free. Join Discord for Basic, or earn roles for Blue and Strawberry.'],
  ['Hats','From crowns to cat ears','Try a jeweled crown, a feathered top hat, a floating halo, a wizard hat or cat ears. Add 2027 glasses for the finishing touch.'],
  ['Wings','Four wing styles','Angel, Dragon, Butterfly and Ember. Pick a wing color in the mod settings. The preview shows Dragon wings.'],
  ['Capes','Six cape designs','Cruzz, Galaxy, Sunset, Checker, Emerald and the 2027 Founder Cape. Turn the model around in Studio to check the fit.'],
  ['Backpacks','Party in a Bucket','A New Year’s exclusive with a party-hat axolotl. Press I to celebrate with confetti. Equipping the backpack hides capes and wings.']
];
const outfits=[
  [frames[0],'Basic Axolotl','The Basic Axolotl paired with Dragon wings.'],
  shot('crown','Crown','A gold crown with a red center stone.'),
  [frames[12],'Dragon wings','The back of the Dragon wings.'],
  shot('emerald','Emerald cape','An Emerald cape paired with Ember wings.'),
  shot('party','Party in a Bucket','A New Year’s backpack with a party-hat axolotl.')
];
const still=document.querySelector('.still');
group('wardrobe',wardrobe.map(x=>x[0]),i=>{
  const turntable=i===0||i===2;
  spin.hidden=document.querySelector('.spinbar').hidden=!turntable;
  still.hidden=turntable;
  if(turntable)rotate(i===0?0:12);
  else {
    still.firstChild.src=outfits[i][0];still.firstChild.alt=outfits[i][1];
    still.onclick=()=>enlarge(outfits,i);
  }
  $('cosTitle').textContent=wardrobe[i][1];$('cosInfo').textContent=wardrobe[i][2];
});
let step=0;
group('steps',replay.map(x=>x[1]),i=>{
  step=i;$('editor').src=replay[i][0];$('editor').alt=replay[i][2];
});
[...$('steps').children].forEach((el,i)=>el.innerHTML='<span>0'+(i+1)+'</span>'+el.textContent+'<i>'+htmlIcon('ArrowRight')+'</i>');
document.querySelector('.featureShot').onclick=()=>enlarge(replay,step);

const wallpaperIds='camp mounts nether sky freeze copper spring warden chaos boat trials tiny swamp caves garden wild axo biomes bee'.split(' ');
const wallpaperTitles='Campfire|Mounts|The Nether|Sky|Ice caves|Copper|Spring|Warden|Chaos|Boat|Trials|Tiny world|Swamp|Caves|Garden|The wild|Axolotls|Biomes|Bees'.split('|');
const collections=[
  ['Wallpapers','Choose from 20 animated menu scenes in the client. Open a still to see it up close.',[
    ['view-snow.png','Snowy campfire','The main menu with a player sitting beside the fire.'],
    ...wallpaperIds.map((id,i)=>['wall-'+id+'.jpg',wallpaperTitles[i],'Main menu wallpaper'])]],
  ['Custom skies','Compare the same landscape under five skies, from the original sky to a galaxy.', ['Off','Sunset','Aurora','Galaxy','Candy'].map(s=>['sky-'+s.toLowerCase()+'.jpg',s==='Off'?'Vanilla':s,'Custom Sky preview'])],
  ['Emotes','Open the emote wheel with B to pick an animation for your character.', ['Wheel','Wave','Clap','Cheer','Bow','Salute','Facepalm','Sit'].map(s=>['emote-'+s.toLowerCase()+'.jpg',s,'Cruzz Emotes'])]
];
const looks=$('looks');
function updateArrows(){
  $('lookPrev').disabled=looks.scrollLeft<=2;
  $('lookNext').disabled=looks.scrollLeft+looks.clientWidth>=looks.scrollWidth-2;
}
group('sets',collections.map(c=>c[0]),i=>{
  const [,info,items]=collections[i];
  $('setInfo').textContent=info;$('lookCount').textContent=items.length+' previews';
  looks.classList.toggle('portraits',i===2);
  looks.replaceChildren(...items.map(([url,name],j)=>{
    const tile=button('',()=>enlarge(items,j));tile.className='tile';
    tile.innerHTML='<img alt="" loading="lazy" src="'+url+'"><strong>'+name+'</strong><i>'+htmlIcon('Maximize2')+'</i>';
    return tile;
  }));
  looks.scrollLeft=0;updateArrows();
});
function advance(sign){
  looks.scrollBy({left:sign*(looks.firstChild.offsetWidth+16),behavior:reduced.matches?'instant':'smooth'});
}
$('lookPrev').onclick=()=>advance(-1);$('lookNext').onclick=()=>advance(1);
looks.onscroll=updateArrows;new ResizeObserver(updateArrows).observe(looks);
for(const id of ['copyHash','copyZip']){
  const btn=$(id),original=btn.innerHTML;
  btn.onclick=async()=>{
    const code=btn.previousElementSibling;
    try{
      await navigator.clipboard.writeText(code.textContent);
      btn.innerHTML='Copied '+htmlIcon('Check');
    }catch{
      const range=document.createRange();range.selectNodeContents(code);
      getSelection().removeAllRanges();getSelection().addRange(range);btn.textContent='Selected — copy manually';
    }
    setTimeout(()=>btn.innerHTML=original,2500);
  };
}
