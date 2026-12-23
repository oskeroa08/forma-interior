const $=s=>document.querySelector(s);
const items=[
 ['Кресло Луна','Кресла',68900,'Букле · 94 × 90 × 75 см'],
 ['Диван Облако','Диваны',142000,'Молочное букле · 235 × 104 × 72 см'],
 ['Столик Ритм','Столы',39000,'Орех · Ø 56 × 48 см'],
 ['Кресло Линия','Кресла',62500,'Ясень и велюр · 78 × 92 × 80 см'],
 ['Пуф Галька','Пуфы',24500,'Шенилл и орех · Ø 60 × 42 см']
];
const tones=[
 ['Терракота','#bd4d14','grayscale(0) brightness(1) contrast(1) sepia(0) saturate(1)'],
 ['Сливочный','#fff0d6','grayscale(1) brightness(1.7) contrast(.64) sepia(.24) saturate(1)'],
 ['Шоколад','#4a2415','grayscale(0) brightness(.53) contrast(1) sepia(0) saturate(.45)']
];
const price=n=>n.toLocaleString('ru-RU')+' ₽';
let featured=0,tone=0,category='Все',cart={};
const art=i=>'<span class="object item'+i+'"></span>';
const dialog=$('dialog'),content=$('#content');
function openPanel(){
 if(!dialog.open)dialog.showModal();
 dialog.scrollTop=0;
}
$('#close').onclick=()=>dialog.close();
dialog.onclick=e=>{if(e.clientX<dialog.getBoundingClientRect().left && e.detail)dialog.close()};
function colors(){
 document.querySelectorAll('.item0').forEach(el=>el.style.setProperty('--tone',tones[tone][2]));
 document.querySelectorAll('.dot').forEach(b=>b.setAttribute('aria-pressed',Number(b.dataset.id)===tone));
}
function swatches(el,i){
 el.replaceChildren();
 if(i!==0)return;
 tones.forEach(([name,color],id)=>{
  const b=document.createElement('button');
  b.className='dot';b.dataset.id=id;b.title=name;
  b.setAttribute('aria-label',name);b.style.setProperty('--color',color);
  b.onclick=()=>{tone=id;colors();if($('#fabric'))$('#fabric').textContent=name};
  el.append(b);
 });
 colors();
}
const motion=matchMedia('(prefers-reduced-motion: reduce)');
const feature=$('#feature');
const decode=src=>{
 const img=new Image();
 img.src='assets/'+src+'.webp';
 return img.decode().catch(()=>{});
};
const ready=Promise.all([decode('luna'),decode('studio'),document.fonts.ready]);
const rangeReady=decode('range');
const studio=$('.studio');

Promise.race([ready,new Promise(resolve=>setTimeout(resolve,2000))])
 .then(()=>studio.classList.remove('loading'));

let target=0;
async function move(direction){
 const i=target=(target+direction+items.length)%items.length;
 if(i)await rangeReady;
 if(target!==i||i===featured)return;
 const old=feature.lastElementChild;
 while(feature.firstElementChild!==old)feature.firstElementChild.remove();
 const layer=document.createElement('span');
 layer.className='layer';
 layer.innerHTML=art(i);
 if(i===0)layer.firstElementChild.style.setProperty('--tone',tones[tone][2]);
 feature.append(layer);
 featured=i;
 $('#title').textContent='0'+(i+1)+'    '+items[i][0];
 swatches($('#palette'),i);
 if(motion.matches){old.remove();return}
 const ease='cubic-bezier(.22,.7,.25,1)';
 const style=getComputedStyle(old);
 const start={opacity:style.opacity,transform:style.transform};
 old.getAnimations().forEach(a=>a.cancel());
 const fade=old.animate([start,{opacity:0,transform:'translateX('+(-direction*13)+'%) scale(.95)'}],{duration:330,easing:ease,fill:'forwards'});
 fade.onfinish=()=>old.remove();
 layer.animate([{opacity:0,transform:'translateX('+(direction*18)+'%) scale(.95)'},{opacity:1,transform:'none'}],{duration:550,easing:ease});
 $('#title').animate([{opacity:0},{opacity:1}],{duration:400});
}
$('#prev').onclick=()=>move(-1);
$('#next').onclick=()=>move(1);
$('#feature').onclick=$('#title').onclick=()=>detail(featured);
function detail(i){
 const [name,,cost,material]=items[i];
 content.innerHTML=`<h2>${name}</h2><div class="stage">${art(i)}</div><p>${material}</p><div id="fabric">${i?'':tones[tone][0]}</div><div class="swatches"></div><button class="solid">В корзину · ${price(cost)}</button>`;
 swatches($('.swatches'),i);
 $('#content .solid').onclick=()=>{
  const key=i+':'+(i?0:tone);
  cart[key]=(cart[key]||0)+1;
  save();bag();
 };
 openPanel();
}
function save(){
 $('#cart span').textContent=Object.values(cart).reduce((a,b)=>a+b,0);
 try{localStorage.setItem('forma-basket-v1',JSON.stringify(cart))}catch{}
}
try{
 const saved=JSON.parse(localStorage.getItem('forma-basket-v1')||'{}');
 for(const [k,n] of Object.entries(saved))if(/^[0-4]:[0-2]$/.test(k)&&Number.isSafeInteger(n)&&n>0)cart[k]=n;
}catch{}
function bag(){
 let total=0;
 content.innerHTML='<h2>Корзина</h2>';
 for(const [key,n] of Object.entries(cart)){
  const [i,t]=key.split(':').map(Number);
  const [name,,cost]=items[i];total+=n*cost;
  const row=document.createElement('div');row.className='bag';
  row.innerHTML=`<div>${name}${i?'':' · '+tones[t][0]}</div><div><button aria-label="Убрать один">−</button> ${n} <button aria-label="Добавить один">+</button></div><b>${price(cost*n)}</b>`;
  row.querySelectorAll('button').forEach((b,j)=>b.onclick=()=>{
   cart[key]+=j?1:-1;if(!cart[key])delete cart[key];save();bag();
  });
  content.append(row);
 }
 content.insertAdjacentHTML('beforeend',total?`<p>Итого · ${price(total)}</p><p>Демонстрационная корзина. Оформление и оплата отключены.</p>`:'<p>Здесь появятся выбранные предметы.</p>');
 content.insertAdjacentHTML('beforeend','<a class="solid" href="#collection">В каталог →</a>');
 $('#content a').onclick=()=>dialog.close();
 openPanel();
}
$('#cart').onclick=bag;
function render(){
 const q=$('input').value.trim().toLowerCase();
 $('#grid').replaceChildren();
 for(const i of [1,2,0,3,4]){
  const [name,type,cost,desc]=items[i];
  if((category!=='Все'&&category!==type)||!(name+' '+desc).toLowerCase().includes(q))continue;
  const b=document.createElement('button');b.className='product';
  b.innerHTML=`<span class="stage">${art(i)}</span><span class="info"><span>${name}</span><span>${price(cost)}</span></span>`;
  b.onclick=()=>detail(i);$('#grid').append(b);
 }
 if(!$('#grid').children.length)$('#grid').innerHTML='<p style="grid-column:1/-1">Ничего не найдено. Попробуйте другое название.</p>';
 document.querySelectorAll('#filters button').forEach(b=>b.setAttribute('aria-pressed',b.textContent===category));
 colors();
}
for(const type of ['Все','Кресла','Диваны','Столы','Пуфы']){
 const b=document.createElement('button');b.textContent=type;b.onclick=()=>{category=type;render()};$('#filters').append(b);
}
$('#search').onclick=()=>{
 category='Все';$('.find').hidden=false;render();
 $('input').focus({preventScroll:true});$('#collection').scrollIntoView();
};
$('input').oninput=render;
$('.find button').onclick=()=>{$('input').value='';$('.find').hidden=true;render()};
swatches($('#palette'),0);render();save();
