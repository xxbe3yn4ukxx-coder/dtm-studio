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
let current = 0;
function select(index) {
  current = (index + slides.length) % slides.length;
  slides.forEach((element,i) => {
    element.classList.toggle('active', i === current);
    cards[i].hidden = i === current;
    tabs[i].setAttribute('aria-current', String(i===current));
  });
  const title = cards[current].querySelector('b').textContent;
  $('.title').textContent = title;
  $('.title').setAttribute('aria-label','Открыть концепт '+title);
  $('.headline .eyebrow span').textContent = cards[current].querySelector('small').textContent;
  $('.count b').textContent = String(current + 1).padStart(2, '0');
  $('.track').style.setProperty('--offset', current * 100 + '%');
  if (!matchMedia('(prefers-reduced-motion: reduce)').matches)
    $('.headline').animate([{opacity:0,transform:'translateY(12px)'},{opacity:1,transform:'none'}],{duration:480,easing:'ease-out'});
}
cards.forEach((card,i)=>{
  if(i) card.querySelector('img').src=slides[i].querySelector('img').src;
  tabs[i].onclick = () => i===current ? card.click() : select(i);
});
$('.title').onclick = () => cards[current].click();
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
  if ($('dialog[open]')) return;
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
const movie = $('video');
all('[data-reel]').forEach(button => button.onclick = () => {
  $('#reel').showModal();
  movie.play().catch(() => { movie.controls = true; });
});
$('#reel').onclose = () => {movie.pause(); movie.currentTime = 0;};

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
    reference && 'Понравился концепт «' + reference + '».',
    data.get('task').trim(), data.get('scope').trim()].filter(Boolean).join('\n');
  window.open($('.direct').href + '?text=' + encodeURIComponent(draft), '_blank', 'noopener,noreferrer');
});
