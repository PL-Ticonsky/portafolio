import { petFacts } from './pet-facts.js';

const pet = document.querySelector('#portfolio-pet');
const sprite = document.querySelector('#pet-sprite');
const bubble = document.querySelector('#pet-bubble');
const factTitle = document.querySelector('#pet-fact-title');
const factText = document.querySelector('#pet-fact-text');
const ctx = sprite.querySelector('canvas').getContext('2d');
const factIds = Object.keys(petFacts);
let lastFact = '';

function drawSleeper() {
  if (!ctx) return;
  const outline = '#141624';
  const black = '#252c3c';
  const shadow = '#354257';
  const light = '#536883';
  const white = '#fff5df';
  const shade = '#ccd0dc';
  const collar = '#e29876';

  function block(color, x, y, width, height) {
    ctx.fillStyle = color;
    ctx.fillRect(x, y, width, height);
  }

  function polygon(color, points) {
    for (let y = 0; y < 32; y++) {
      const scan = y+.5;
      const edges = [];
      points.forEach(([ax, ay], index) => {
        const [bx, by] = points[(index + 1) % points.length];
        if (Math.min(ay, by) <= scan && Math.max(ay, by) > scan) {
          edges.push(Math.round(ax + (bx-ax)*(scan-ay)/(by-ay)));
        }
      });
      edges.sort((a,b) => a-b);
      for (let i = 0; i < edges.length; i += 2) block(color, edges[i], y, edges[i+1]-edges[i], 1);
    }
  }

  // Lomo, pata recogida y cola vuelta sobre las dos patas delanteras.
  polygon('#191b2c', [[4,26],[12,25],[66,25],[74,27],[67,30],[12,30]]);
  polygon(outline, [[22,18],[28,11],[37,8],[48,8],[61,11],[69,16],[72,21],[69,25],[64,28],[22,28],[18,24]]);
  polygon(black, [[23,18],[30,12],[38,9],[48,9],[60,12],[68,16],[70,21],[67,24],[63,27],[24,27],[21,24]]);
  polygon(shadow, [[27,16],[32,12],[39,10],[48,10],[57,12],[60,14],[52,13],[43,14],[36,13],[31,16]]);
  polygon(light, [[34,12],[40,10],[49,10],[54,12],[48,11],[41,12],[37,13]]);
  polygon(shade, [[25,20],[31,19],[40,21],[46,21],[52,23],[58,22],[63,23],[60,27],[34,27],[27,24]]);
  polygon(white, [[28,20],[33,20],[41,22],[47,22],[52,25],[45,25],[38,23],[33,24]]);
  polygon(outline, [[37,20],[45,19],[53,21],[58,20],[66,17],[71,16],[73,17],[74,21],[72,25],[67,28],[56,29],[45,28],[33,28],[32,25]]);
  polygon(shadow, [[39,21],[45,20],[53,22],[58,21],[67,18],[71,17],[72,18],[73,21],[71,24],[66,27],[57,28],[45,27],[34,27],[34,25]]);
  polygon(light, [[55,23],[60,22],[66,20],[71,18],[71,20],[68,23],[62,25],[57,26]]);
  polygon(shade, [[45,22],[46,24],[42,26],[36,27],[34,26],[34,25],[39,23]]);
  polygon(white, [[37,24],[41,23],[43,24],[40,26],[35,26]]);

  polygon(outline, [[4,21],[7,19],[9,15],[8,10],[10,7],[13,8],[17,13],[19,13],[22,9],[25,9],[27,12],[26,17],[30,20],[29,24],[25,27],[7,27],[3,24]]);
  polygon(shadow, [[5,21],[8,20],[10,16],[9,11],[10,8],[12,9],[17,14],[20,14],[23,10],[25,11],[26,13],[25,18],[29,21],[27,24],[24,26],[7,26],[4,24]]);
  polygon(light, [[10,9],[12,10],[14,13],[11,12]]);
  polygon(light, [[22,13],[24,11],[25,12],[24,14]]);
  polygon(white, [[6,21],[10,20],[11,17],[14,16],[17,17],[16,20],[20,22],[24,21],[25,23],[23,25],[6,25],[5,23]]);
  polygon(collar, [[25,19],[28,21],[27,23],[23,23],[23,21]]);
  block('#f1bd77', 25, 23, 1, 2);
  block(outline, 6, 22, 3, 2);
  block(outline, 13, 20, 2, 1);
  block(outline, 15, 19, 1, 1);
  block(shade, 11, 24, 4, 1);

}

function contextualProject() {
  const tab = document.querySelector('#cli:not([hidden]) [data-terminal-tab][aria-selected="true"]');
  return tab?.dataset.terminalTab || '';
}

function tellFact(preferContext = false) {
  const project = contextualProject();
  const nextIndex = (factIds.indexOf(lastFact)+1) % factIds.length;
  const id = preferContext && Object.hasOwn(petFacts, project) ? project : factIds[nextIndex];
  const fact = petFacts[id];
  lastFact = id;
  factTitle.textContent = fact.title;
  factText.textContent = fact.text;
  bubble.hidden = false;
  sprite.setAttribute('aria-expanded', 'true');
}

function closeBubble() {
  bubble.hidden = true;
  sprite.setAttribute('aria-expanded', 'false');
}

sprite.addEventListener('click', () => tellFact(true));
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

drawSleeper();
