import {t} from '../i18n/i18n.js';
import {drawPalo} from './pet-sprites.js?v=1';

const layers = document.querySelectorAll('#palo-sleep canvas');

layers.forEach((canvas, index) => drawPalo(canvas, index));

const palo = document.querySelector('#palo-sleep');
const bubble = document.querySelector('#palo-bubble');
const message = document.querySelector('#palo-message');
const comments = [
  '¿Sabías que la A.I. automatizó todo el trabajo por el que he estudiado?',
  'Tengo 3 años, soy un adulto gatuno.',
  '¿Qué pasará cuando llegue el RSI?',
  'Miau. En la carpeta Sobre mí hay sitio para una foto mía, ¿verdad?',
  'Ticonsky tiene +550 kg de total.',
  '¿Si quitan RSA ya no tendré galletas? :c',
  'En la terminal, tree muestra las carpetas. Le digo mi rascador favorito.',
  '¿Cuándo saldrá el próximo modelo?… Ojalá nunca.',
  'Triton es mi mejor amigo.',
  'Sin rentabilidad pero con reemplazabilidad.',
  'Si buscas un descanso, en la terminal puedes escribir game. Yo sigo durmiendo.',
  'Ticonsky puede ser reemplazado :0',
];
let commentIndex = 0;

function speak() {
  message.textContent = t(comments[commentIndex]);
  commentIndex = (commentIndex + 1) % comments.length;
  bubble.hidden = false;
  palo.scrollIntoView({block:'nearest'});
  palo.setAttribute('aria-expanded', 'true');
}

function closeBubble(restoreFocus = false) {
  bubble.hidden = true;
  palo.setAttribute('aria-expanded', 'false');
  if (restoreFocus) palo.focus({preventScroll:true});
}

palo.addEventListener('click', () => bubble.hidden ? speak() : closeBubble());
document.querySelector('#palo-next').addEventListener('click', speak);
document.querySelector('#palo-close').addEventListener('click', () => closeBubble(true));
palo.parentElement.addEventListener('keydown', event => {
  if (event.key !== 'Escape' || bubble.hidden) return;
  event.preventDefault();
  event.stopPropagation();
  closeBubble(true);
});
document.addEventListener('click', event => {
  if (!bubble.hidden && !event.target.closest('#palo-sleep, #palo-bubble, #sky-palo, [data-greet]')) closeBubble();
});

document.querySelector('#sky-palo').onclick = () => {
  if (document.querySelector('#profile-panel').inert) document.querySelector('#profile-toggle').click();
  speak();
  palo.focus({preventScroll:true});
};
