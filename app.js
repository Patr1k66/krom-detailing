'use strict';
const $ = selector => document.querySelector(selector);
const all = selector => [...document.querySelectorAll(selector)];
const reduced = matchMedia('(prefers-reduced-motion: reduce)');
const rubles = new Intl.NumberFormat('ru-RU');
const price = value => rubles.format(value) + ' ₽';
const services = [
  {name:'Полировка кузова', prices:[18000,22000,26000], info:'Убираем мелкие царапины и следы от моек, возвращаем глубину цвета. Подбираем пасту и круг на тестовом участке. От 8 часов.'},
  {name:'Керамическое покрытие', prices:[24000,28000,34000], info:'Обезжириваем кузов, наносим два слоя керамики и оставляем покрытие закрепиться в сухом боксе. Полировка рассчитывается отдельно. От 1 дня.'},
  {name:'Защитная плёнка', prices:[65000,75000,90000], info:'Оклеиваем передний бампер, капот, передние крылья и зеркала прозрачной полиуретановой плёнкой. От 2 дней.'},
  {name:'Химчистка салона', prices:[14000,17000,21000], info:'Чистим сиденья, потолок, дверные карты, ковролин и багажник. Обрабатываем кожу кондиционером, просушиваем салон. От 8 часов.'},
  {name:'Детейлинг-мойка', prices:[4500,5500,6500], info:'Смываем дорожную грязь пеной, вручную очищаем кузов и диски, продуваем стыки воздухом. От 2 часов.'}
];
const cars = [
  {id:'porsche', brand:'Porsche', model:'Porsche 911 Turbo S', caption:'Полировка и керамика', description:'Убрали круговые следы от моек на графитовом кузове. После финишной полировки нанесли два слоя керамики.', duration:'2 дня', size:0, treatments:[0,1]},
  {id:'bmw', brand:'BMW', model:'BMW M4 Competition', caption:'Плёнка и химчистка', description:'Оклеили прозрачной плёнкой переднюю часть кузова и зеркала. В салоне почистили кожу и убрали следы реагентов с ковролина.', duration:'3 дня', size:0, treatments:[2,3]},
  {id:'amg', brand:'Mercedes', model:'Mercedes-AMG G 63', caption:'Защитная плёнка', description:'Сохранили заводской сатиновый финиш. На капот, крылья, бампер и зеркала нанесли матовую защитную плёнку.', duration:'2 дня', size:2, treatments:[2]}
];
const arrow = '<svg aria-hidden="true"><use href="#diagonal"/></svg>';
const totalCost = (indices, size) => indices.reduce((sum,i) => sum + services[i].prices[size],0);
const easing = 'cubic-bezier(.2,.8,.2,1)';
function reveal(element) {
  if (!reduced.matches) element.animate([{opacity:0,transform:'translateY(12px)'},{opacity:1,transform:'none'}],{duration:540,easing});
}

// Navigation and scroll effects
const header = $('#header');
const burger = $('.burger');
function menu(open){
  header.classList.toggle('open',open);
  burger.setAttribute('aria-expanded',open);
  burger.setAttribute('aria-label',open ? 'Закрыть меню' : 'Открыть меню');
}
burger.onclick = () => menu(!header.classList.contains('open'));
document.addEventListener('click',event => {
  if (!event.target.closest('.burger')) menu(false);
});
document.addEventListener('keydown',event => {
  if (event.key === 'Escape' && header.classList.contains('open')){
    menu(false);
    burger.focus();
  }
});
header.addEventListener('focusout',event => {
  if (!header.contains(event.relatedTarget)) menu(false);
});
matchMedia('(max-width:980px)').addEventListener('change',()=>menu(false));
const scene = $('.scene');
const hero = $('.hero');
const pitch = $('.pitch');
const frames = all('.frame');
// Light follows the pointer over the paint without moving the text or the car.
const pointer = matchMedia('(hover:hover) and (pointer:fine)');
let lightFrame;
hero.addEventListener('pointermove',event => {
  if (!pointer.matches || reduced.matches) return;
  cancelAnimationFrame(lightFrame);
  lightFrame = requestAnimationFrame(() => {
    const box = $('.frames').getBoundingClientRect();
    const x = (event.clientX - box.left) / box.width;
    const y = (event.clientY - box.top) / box.height;
    hero.classList.toggle('lit',x > .37 && y > .23 && y < .83);
    hero.style.setProperty('--light-x',x*100+'%');
    hero.style.setProperty('--light-y',y*100+'%');
  });
});
hero.addEventListener('pointerleave',() => {
  cancelAnimationFrame(lightFrame);
  hero.classList.remove('lit');
});
function placeScene(){
  hero.style.setProperty('--intro',pitch.offsetTop + pitch.offsetHeight + 'px');
}
new ResizeObserver(placeScene).observe(pitch);
addEventListener('resize',placeScene);
placeScene();
let ticking = false;
function updateScroll(){
  header.classList.toggle('scrolled', scrollY > 26);
  if (!reduced.matches && scrollY <= hero.offsetHeight + 100){
    scene.style.setProperty('--shift', Math.round(scrollY * .16) + 'px');
  }
  ticking = false;
}
addEventListener('scroll',() => {
  if (!ticking) requestAnimationFrame(updateScroll);
  ticking = true;
},{passive:true});
updateScroll();
const observer = new IntersectionObserver(entries => {
  for (const {target,isIntersecting} of entries) if (isIntersecting){
    target.classList.remove('pending');
    observer.unobserve(target);
  }
},{rootMargin:'0px 0px -5%'});
all('[data-reveal]').forEach(section => {
  if (section.getBoundingClientRect().top > innerHeight && !reduced.matches){
    section.classList.add('pending');
    observer.observe(section);
  }
});

// Hero and project gallery
let current = 0;
let project = 0;
function changeSlide(step) {
  current = (current + step + cars.length) % cars.length;
  frames.forEach((frame,i) => frame.classList.toggle('current', i === current));
  $('#number').textContent = String(current+1).padStart(2,'0');
  $('.track i').style.transform = 'translateX('+current*100+'%)';
  $('.caption strong').textContent = cars[current].model;
  $('.caption small').textContent = cars[current].caption;
  reveal($('.caption span'));
  reveal($('#number'));
}
$('.prev').onclick = () => changeSlide(-1);
$('.next').onclick = () => changeSlide(1);
$('.carousel').onkeydown = event => {
  if (event.key === 'ArrowLeft') changeSlide(-1);
  if (event.key === 'ArrowRight') changeSlide(1);
};
function swipe(element,callback) {
  let start;
  element.addEventListener('touchstart', event => {
    start = event.touches.length === 1 ? event.touches[0] : null;
  },{passive:true});
  element.addEventListener('touchend', event => {
    if (!start) return;
    const dx = event.changedTouches[0].clientX - start.clientX;
    const dy = event.changedTouches[0].clientY - start.clientY;
    if (Math.abs(dx) > Math.max(50, Math.abs(dy)*1.5)) callback(dx < 0 ? 1 : -1);
    start = null;
  },{passive:true});
}
swipe(hero,changeSlide);
swipe($('.project'),step => showProject((project+step+cars.length)%cars.length));
function mark(container,selected) {
  all(container+' button').forEach((button,i) => button.setAttribute('aria-pressed', i === selected));
}
function showProject(index) {
  project = index;
  const car = cars[index];
  mark('#models',index);
  const photo = $('#result-photo');
  photo.src = 'assets/'+car.id+'.webp';
  photo.alt = car.model + ' — ' + car.caption;
  $('#model').textContent = car.model;
  $('#description').textContent = car.description;
  $('#terms').textContent = car.duration + '  ·  ' + price(totalCost(car.treatments,car.size));
  if (!reduced.matches) photo.animate([{clipPath:'inset(0 100% 0 0)',transform:'scale(1.05)'},{clipPath:'inset(0)',transform:'none'}],{duration:700,easing});
  reveal($('.result'));
}
cars.forEach((car,i) => {
  const button = document.createElement('button');
  button.textContent = car.brand;
  button.onclick = () => showProject(i);
  $('#models').append(button);
});
showProject(0);
$('.caption').onclick = () => showProject(current);
$('#repeat').onclick = () => configure(cars[project].size,cars[project].treatments);

// Services and estimate
let size = 0;
let selected = [];
const request = $('#request');
services.forEach((service,i) => {
  const detail = document.createElement('details');
  detail.name = 'service';
  detail.open = i === 0;
  detail.innerHTML = '<summary>'+service.name+'<small>от '+price(service.prices[0])+'</small></summary><p>'+service.info+'</p><a class="text-link" href="#calc">Рассчитать стоимость '+arrow+'</a>';
  detail.querySelector('a').onclick = () => configure(size,[i]);
  $('#service-list').append(detail);
  const option = document.createElement('label');
  option.className = 'option';
  option.innerHTML = '<input type="checkbox">'+service.name+'<span></span>';
  $('#options').append(option);
  request.add(new Option(service.name,i));
});
const checks = all('#options input');
const classes = all('#classes button');
const estimate = $('#estimate').textContent;
function configure(index,indices){
  size = index;
  mark('#classes',size);
  checks.forEach((check,i) => {
    check.checked = indices.includes(i);
    check.nextElementSibling.textContent = price(services[i].prices[size]);
  });
  updateCost();
}
function updateCost(){
  selected = checks.flatMap((check,i) => check.checked ? [i] : []);
  $('#total').textContent = price(totalCost(selected,size));
  $('#estimate').textContent = selected.length ? estimate : 'Выберите хотя бы одну услугу для расчёта.';
  $('.summary button').disabled = !selected.length;
  reveal($('#total'));
}
classes.forEach((button,i) => button.onclick = () => configure(i,selected));
$('#options').onchange = updateCost;
configure(0,[0,1]);

// The portfolio demo only shows a preview. No personal data is saved or transmitted.
const booking = $('#booking');
const form = booking.querySelector('form');
const confirmation = $('.confirmation');
const phone = form.elements.phone;
function edit(){
  form.hidden = false;
  confirmation.hidden = true;
}
request.onchange = () => $('#selection').hidden = request.value !== 'estimate';
all('[data-book]').forEach(button => button.onclick = () => {
  edit();
  request.querySelector('[value="estimate"]')?.remove();
  if (button.dataset.book === 'estimate'){
    request.add(new Option('Мой расчёт','estimate'));
    request.value = 'estimate';
    $('#selection').textContent = classes[size].textContent + ' · ' + price(totalCost(selected,size)) + '\n' + selected.map(i => services[i].name).join(', ');
  } else {
    request.value = 0;
  }
  request.onchange();
  booking.showModal();
  (request.value === 'estimate' ? form.elements.client : request).focus();
});
$('.close').onclick = () => booking.close();
booking.addEventListener('click',event => {
  const box = booking.getBoundingClientRect();
  if (event.target === booking && (event.clientX < box.left || event.clientX > box.right || event.clientY < box.top || event.clientY > box.bottom)) booking.close();
});
booking.onclose = () => {
  form.reset();
  phone.setCustomValidity('');
  $('#recap').textContent = '';
};
phone.oninput = () => {
  const valid = /^[+\d()\s-]+$/.test(phone.value) && /^(?:[78])?\d{10}$/.test(phone.value.replace(/\D/g,''));
  phone.setCustomValidity(valid ? '' : 'Введите 10 цифр номера с кодом города или оператора, можно с +7 или 8.');
};
form.onsubmit = event => {
  event.preventDefault();
  phone.oninput();
  if (!form.reportValidity()) return;
  const service = request.value === 'estimate' ? $('#selection').textContent : request.selectedOptions[0].textContent;
  $('#recap').textContent = form.elements.client.value.trim() + ' · ' + phone.value + '\n' + service;
  form.hidden = true;
  confirmation.hidden = false;
  reveal(confirmation);
  $('#edit').focus();
};
$('#edit').onclick = () => {edit(); request.focus();};
