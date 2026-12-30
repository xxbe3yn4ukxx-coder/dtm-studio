'use strict';
const $ = selector => document.querySelector(selector);
const all = selector => [...document.querySelectorAll(selector)];
const slides = all('.slide');
const cards = all('.card');
const tabs = all('.chapter');
const theme = $('.theme');
function setTheme(light){
  document.documentElement.dataset.theme = light ? 'light' : 'dark';
  $('meta[name=theme-color]').content = light ? '#fafaf8' : '#0b0b0b';
  theme.title = light ? 'Включить тёмную тему' : 'Включить светлую тему';
  theme.setAttribute('aria-label', theme.title);
}
setTheme(document.documentElement.dataset.theme === 'light');
theme.onclick = () => {
  setTheme(document.documentElement.dataset.theme !== 'light');
  try {localStorage.setItem('dtm-color', document.documentElement.dataset.theme);} catch {}
};
const bg = $('.backfilm');
const movie = $('#reel video');
const player = $('#reel');
const pause = $('.pause-film');
let paused = matchMedia('(prefers-reduced-motion: reduce)').matches || navigator.connection?.saveData;
let visible = true;
let current = -1;
function playback(){
  if (paused || current !== -1 || !visible || document.hidden || player.open) return bg.pause();
  if (!bg.src) bg.src = movie.src;
  bg.play().catch(e => { if(e.name !== 'AbortError'){paused=true; renderPause();} });
}
function renderPause(){
  pause.setAttribute('aria-label', paused ? 'Включить фоновое видео' : 'Пауза фона');
  pause.querySelector('path').setAttribute('d',paused?'M6 4v16l13-8Z':'M8 5v14M16 5v14');
}
pause.onclick = () => {paused=!paused; renderPause(); playback();};
new IntersectionObserver(([entry])=>{visible=entry.isIntersecting;playback();}).observe($('.hero'));
document.addEventListener('visibilitychange',playback);
function select(index) {
  current = (index + 6) % 5 - 1;
  const reel = current === -1;
  $('.hero').dataset.project = current;
  $('.hero').classList.toggle('show-film',reel);
  slides.forEach((s,i)=>{s.classList.toggle('active',i===current);cards[i].hidden=i===current;});
  tabs.forEach((t,i)=>t.setAttribute('aria-current',String(i===current+1)));
  const title = reel ? 'Шоурил' : cards[current].querySelector('b').textContent;
  $('.title').textContent=title;
  $('.title').setAttribute('aria-label',reel?'Смотреть шоурил':'Открыть проект '+title);
  $('.headline .eyebrow').firstChild.nextSibling.textContent = reel ? 'DTM Studio  /  ' : 'Проект  /  ';
  $('.headline .eyebrow span').textContent=reel?'3D-анимация':cards[current].querySelector('small').textContent;
  $('.watch span:last-child').firstChild.textContent=reel?'На весь экран':'Шоурил';
  $('.count b').textContent='0'+(current+2);
  $('.track').style.setProperty('--offset',(current+1)*100+'%');
  playback();
}
cards.forEach((c,i)=>{if(i)c.querySelector('img').src=slides[i].querySelector('img').src;});
tabs.forEach((t,i)=>t.onclick=()=>i-1===current?$('.title').click():select(i-1));
$('.title').onclick=()=>current===-1?$('.watch').click():cards[current].click();
renderPause();
select(-1);
const move = step => select(current + step);
$('.next').onclick = () => move(1);
$('.prev').onclick = () => move(-1);
let start;
$('.hero').addEventListener('touchstart', event => {
  start = event.touches.length === 1 ? event.touches[0] : null;
}, {passive:true});
$('.hero').addEventListener('touchend', event => {
  if (!start) return;
  const dx = event.changedTouches[0].clientX - start.clientX;
  const dy = event.changedTouches[0].clientY - start.clientY;
  if (Math.abs(dx) > 50 && Math.abs(dx) > Math.abs(dy) * 1.7) move(dx < 0 ? 1 : -1);
  start = null;
}, {passive:true});

const menu = $('.menu');
function setMenu(open) {
  menu.setAttribute('aria-expanded', String(open));
  $('nav').classList.toggle('open', open);
}
menu.onclick = () => setMenu(!$('.open'));
document.addEventListener('click', event => {
  if (!menu.contains(event.target)) setMenu(false);
});
document.addEventListener('keydown', event => {
  if (event.target.matches('input,textarea') || $('dialog[open]')) return;
  if (event.key === 'Escape' && $('nav.open')) {setMenu(false); menu.focus();}
  if ($('.hero').getBoundingClientRect().bottom < innerHeight / 3) return;
  if (event.key === 'ArrowLeft') move(-1);
  if (event.key === 'ArrowRight') move(1);
});

for (const modal of all('dialog')) {
  modal.prepend($('#dismiss').content.cloneNode(true));
  modal.querySelector('.close').onclick = () => modal.close();
  modal.addEventListener('click', event => {
    const rect = modal.getBoundingClientRect();
    if (event.target === modal && (event.clientX < rect.left || event.clientX > rect.right ||
        event.clientY < rect.top || event.clientY > rect.bottom)) modal.close();
  });
}
all('[data-reel]').forEach(button => button.onclick = () => {
  bg.pause();
  player.showModal();
  movie.play().catch(()=>{movie.controls=true;});
  if (movie.requestFullscreen) movie.requestFullscreen().catch(()=>{});
  else if(movie.webkitEnterFullscreen && movie.readyState) movie.webkitEnterFullscreen();
});
player.onclose=()=>{movie.pause();movie.currentTime=0;playback();};
movie.onended=()=>{if(document.fullscreenElement===movie)document.exitFullscreen().catch(()=>{});player.close();};
const split = $('.compare input');
function compare(){
  $('.compare').style.setProperty('--split', split.value+'%');
  split.setAttribute('aria-valuetext', $('.bd-left').textContent+' '+split.value+'%, финал '+(100-split.value)+'%');
}
split.oninput=compare;
all('[data-stage]').forEach(button=>button.onclick=()=>{
  all('[data-stage]').forEach(b=>b.setAttribute('aria-pressed',String(b===button)));
  $('.before').src='assets/day-'+button.dataset.stage+'.webp';
  $('.before').alt=button.dataset.stage==='shoot'?'Съёмка на зелёном фоне':'Героиня без зелёного фона';
  $('.bd-left').textContent=button.textContent;
  if(+split.value<10) split.value=65;
  compare();
});
compare();
const project = $('#project');
all('.card').forEach(button => button.onclick = () => {
  const img = button.querySelector('img');
  $('#project img').src = img.src;
  $('#project img').alt = img.alt;
  $('#concept-name').textContent = button.querySelector('b').textContent;
  $('#project p').textContent = button.dataset.story;
  project.showModal();
  project.scrollTop = 0;
});

const contact = $('#contact');
const form = $('form');
let reference = '';
all('[data-contact]').forEach(button => button.onclick = () => {
  reference = project.open ? $('#concept-name').textContent : '';
  project.close();
  contact.showModal();
  contact.scrollTop = 0;
  $('#brief-title').textContent = reference ? 'Проект в стиле ' + reference : 'Обсудить проект';
});
form.addEventListener('submit', event => {
  event.preventDefault();
  const data = new FormData(form);
  const draft = ['Булат, здравствуйте! Хочу обсудить 3D-проект с DTM Studio.',
    reference && 'Понравился проект «' + reference + '».',
    data.get('task').trim(), data.get('scope').trim()].filter(Boolean).join('\n');
  window.open($('.direct').href + '?text=' + encodeURIComponent(draft), '_blank', 'noopener,noreferrer');
});
