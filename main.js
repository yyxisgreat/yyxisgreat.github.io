const $ = selector => document.querySelector(selector);
const $$ = selector => [...document.querySelectorAll(selector)];
const root = document.documentElement;
const switchLanguage = zh => {
  root.lang = zh ? 'zh-CN' : 'en';
  const file = zh ? 'Yixiang-Yang-CV-zh.pdf' : 'Yixiang-Yang-CV.pdf';
  $('#cv').href = 'assets/' + file;
  $('#cv').download = file;
  $('#lang').setAttribute('aria-label', zh ? 'Switch to English' : '切换到中文');
  $$('.thumb').forEach(b => b.setAttribute('aria-label', (zh ? '查看图示 · ' : 'View figure · ') + b.parentElement.querySelector('h3').textContent));
  $('#list').setAttribute('aria-label',zh ? '列表视图' : 'List view');
  $('#grid').setAttribute('aria-label',zh ? '双栏视图' : 'Grid view');
  $('#theme').setAttribute('aria-label',zh ? '深色模式' : 'Dark mode');
  updateNav();
};
function menu(open) {
  $('#nav').classList.toggle('open',open);
  $('#menu').setAttribute('aria-expanded',String(open));
}
$('#menu').onclick = () => menu(!$('#nav').classList.contains('open'));
document.addEventListener('click', e => {if(!e.target.closest('#menu')) menu(false)});
document.addEventListener('keydown', e => {if(e.key==='Escape') menu(false)});
function updateNav() {
  const sections = $$('main section');
  const nearEnd = window.scrollY + window.innerHeight >= root.scrollHeight-3;
  const current = nearEnd ? sections.at(-1) : sections.filter(s=>s.getBoundingClientRect().top<=114).at(-1) || sections[0];
  $$('nav a').forEach(a=>a.hash==='#'+current.id ? a.setAttribute('aria-current','location') : a.removeAttribute('aria-current'));
}
window.addEventListener('scroll',updateNav,{passive:true});
window.addEventListener('resize',updateNav);
$('#lang').onclick = () => {
  switchLanguage(root.lang==='en');
  try {localStorage.setItem('language',root.lang)} catch {}
};
let saved;
try {saved=localStorage.getItem('language')} catch {}
switchLanguage(saved==='zh-CN');
$$('.tabs button').forEach(button => button.onclick=()=>{
  $$('.tabs button').forEach(b=>b.setAttribute('aria-pressed',String(b===button)));
  $$('[data-first="0"]').forEach(a=>a.hidden=button.id==='first');
  updateNav();
});
function setDark(on) {
  root.classList.toggle('dark',on);
  $('#theme').setAttribute('aria-pressed',String(on));
}
try{setDark(localStorage.getItem('theme')==='dark')}catch{}
$('#theme').onclick=()=>{
  const dark=!root.classList.contains('dark');
  setDark(dark);
  try{localStorage.setItem('theme',dark?'dark':'light')}catch{}
};
$$('.views button').forEach(button=>button.onclick=()=>{
  $$('.views button').forEach(b=>b.setAttribute('aria-pressed',String(b===button)));
  $('#papers').classList.toggle('grid',button.id==='grid');
  updateNav();
});
const dialog=$('dialog');
let active;
const visiblePapers=()=>$$('.paper:not([hidden])');
function display(article){
  active=article;
  const papers=visiblePapers();
  $('#position').textContent=(papers.indexOf(article)+1)+' / '+papers.length;
  $('.details').replaceChildren(article.querySelector('template').content.cloneNode(true));
  $('.details h3').id='paper-title';
  $('.zoom').onclick=toggleZoom;
  $('.zoomToggle').setAttribute('aria-pressed','false');
  dialog.classList.remove('magnified');
  if(!dialog.open)dialog.showModal();
  dialog.scrollTop=0;
}
function move(direction){
  const papers=visiblePapers();
  display(papers[(papers.indexOf(active)+direction+papers.length)%papers.length]);
}
function toggleZoom(e){
  const view=$('.diagram');
  const rect=view.getBoundingClientRect();
  const byImage=e.currentTarget.classList.contains('zoom') && e.detail>0;
  const x=byImage?(e.clientX-rect.left)/rect.width:.5;
  const y=byImage?(e.clientY-rect.top)/rect.height:.5;
  const magnified=dialog.classList.toggle('magnified');
  $('.zoomToggle').setAttribute('aria-pressed',String(magnified));
  view.scrollLeft=view.scrollWidth*x-view.clientWidth/2;
  view.scrollTop=view.scrollHeight*y-view.clientHeight/2;
  if(magnified)dialog.scrollTop=view.offsetTop-$('.tools').offsetHeight-18;
  else dialog.scrollTop=0;
}
$$('[data-open]').forEach(button=>button.onclick=()=>display(button.closest('.paper')));
$('.zoomToggle').onclick=toggleZoom;
$('.prev').onclick=()=>move(-1);
$('.next').onclick=()=>move(1);
$('.close').onclick=()=>dialog.close();
dialog.addEventListener('click',e=>{if(e.target===dialog || e.target.closest('a.intern')) dialog.close()});
dialog.addEventListener('keydown',e=>{
  if(dialog.classList.contains('magnified'))return;
  if(e.key==='ArrowLeft')move(-1);
  if(e.key==='ArrowRight')move(1);
});
