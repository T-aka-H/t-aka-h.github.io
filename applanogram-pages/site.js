'use strict';
const one=sel=>document.querySelector(sel),all=sel=>[...document.querySelectorAll(sel)];
const en=document.documentElement.lang==='en',menu=one('.menu');
function navigation(open){
 menu.setAttribute('aria-expanded',String(open));
 one('#menu').classList.toggle('visible',open)
}
menu.onclick=()=>navigation(menu.getAttribute('aria-expanded')!=='true');
document.addEventListener('click',e=>{if(!menu.contains(e.target))navigation(false)});
document.addEventListener('keydown',e=>{
 if(e.key==='Escape'&&menu.getAttribute('aria-expanded')==='true'){navigation(false);menu.focus()}
});
const demo=one('.sort');
if(demo){
 const label=demo.querySelector('span'),original=label.textContent;
 demo.onclick=()=>{
  const sorted=one('.scene').classList.toggle('arranged');
  demo.setAttribute('aria-pressed',String(sorted));
  label.textContent=sorted?(en?'Restore the layout':'元の配置に戻す'):original;
  one('#result').textContent=sorted?(en?'Sample icons sorted by color.':'見本のアイコンを色順に並べ替えました。'):(en?'Sample restored.':'見本を元に戻しました。')
 };
 const buttons=all('[data-panel]');
 for(const b of buttons){
  b.setAttribute('aria-controls',b.dataset.panel);
  b.onclick=()=>buttons.forEach(x=>{
   x.setAttribute('aria-pressed',String(b===x));
   one('#'+x.dataset.panel).hidden=b!==x
  })
 }
 const dialog=one('dialog'),picture=dialog.querySelector('img');
 all('.shot,.enlarge').forEach(b=>b.onclick=()=>{
  const source=b.closest('article').querySelector('img');
  picture.src=source.src;picture.alt=source.alt;
  dialog.setAttribute('aria-label',picture.alt);dialog.showModal()
 });
 dialog.onclick=e=>{if(e.target!==picture)dialog.close()}
}
let mark=()=>{};
const search=one('.search input');
if(search){
 const clean=t=>t.normalize('NFKC').toLowerCase().trim();
 const items=all('details');let opened=null;
 function filter(){
  const tokens=clean(search.value).split(/\s+/).filter(Boolean);
  if(tokens.length&&!opened)opened=items.map(d=>d.open);
  items.forEach((d,i)=>{
   d.hidden=!tokens.every(w=>clean(d.textContent).includes(w));
   d.open=tokens.length?!d.hidden:(opened?.[i]??d.open)
  });
  if(!tokens.length)opened=null;
  all('.doc section').forEach(s=>s.hidden=!s.querySelector('details:not([hidden])'));
  one('#empty').hidden=items.some(d=>!d.hidden);mark()
 }
 search.addEventListener('input',filter);
 all('.doc nav a').forEach(a=>a.addEventListener('click',()=>{if(search.value){search.value='';filter()}}));
}
if(one('.doc')){
 const links=all('.doc nav a');
 mark=()=>{
  const end=scrollY>0 && Math.ceil(scrollY+innerHeight)>=document.documentElement.scrollHeight-1;
  const current=end ? links.filter(a=>!one(a.hash).hidden).at(-1) : links.filter(a=>!one(a.hash).hidden && one(a.hash).getBoundingClientRect().top<=120).pop() || links.find(a=>!one(a.hash).hidden);
  links.forEach(a=>{a.classList.toggle('active',current===a);if(current===a)a.setAttribute('aria-current','location');else a.removeAttribute('aria-current')})
 };
 mark();window.addEventListener('scroll',mark,{passive:true})
}
