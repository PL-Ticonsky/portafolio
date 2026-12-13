import {t} from '../i18n/i18n.js';
import {drawTicon} from './pet-sprites.js?v=1';
import { petFacts } from './pet-facts.js';

const pet = document.querySelector('#portfolio-pet');
const sprite = document.querySelector('#pet-sprite');
const bubble = document.querySelector('#pet-bubble');
const factTitle = document.querySelector('#pet-fact-title');
const factText = document.querySelector('#pet-fact-text');
const factIds = Object.keys(petFacts);
let lastFact = '';

function contextualProject() {
  const tab = document.querySelector('#cli:not([hidden]) [data-terminal-tab][aria-selected="true"]');
  return tab?.dataset.terminalTab || '';
}

function fitBubble() {
  if (bubble.hidden) return;
  const top = document.querySelector('.workspace-top').getBoundingClientRect().bottom+8;
  bubble.style.translate = '';
  const rect = bubble.getBoundingClientRect();
  const delta = Math.max(top-rect.top, Math.min(0,innerHeight-rect.bottom-10));
  bubble.style.translate = '0 '+delta+'px';
}
window.addEventListener('resize',fitBubble);
window.addEventListener('scroll',fitBubble,{passive:true});

function tellFact(preferContext = false) {
  const project = contextualProject();
  const nextIndex = (factIds.indexOf(lastFact)+1) % factIds.length;
  const id = preferContext && Object.hasOwn(petFacts, project) ? project : factIds[nextIndex];
  const fact = petFacts[id];
  lastFact = id;
  factTitle.textContent = t(fact.title);
  factText.textContent = t(fact.text);
  bubble.hidden = false;
  fitBubble();
  sprite.setAttribute('aria-expanded', 'true');
}

function closeBubble() {
  bubble.hidden = true;
  sprite.setAttribute('aria-expanded', 'false');
}

sprite.addEventListener('click', () => bubble.hidden ? tellFact(true) : closeBubble());
document.addEventListener('click', event => {
  if (!bubble.hidden && !pet.contains(event.target)) closeBubble();
});
window.addEventListener('hashchange', closeBubble);
document.querySelector('#pet-next').onclick = () => tellFact();
document.querySelector('#pet-close').onclick = () => {
  closeBubble();
  sprite.focus({preventScroll:true});
};
pet.addEventListener('keydown', event => {
  if (event.key === 'Escape' && !bubble.hidden) {
    event.preventDefault();
    closeBubble();
    sprite.focus({preventScroll:true});
  }
});

drawTicon(sprite.querySelector('canvas'));
