import {t} from '../i18n/i18n.js';
const storageKey = 'ticonsky.mouseGuide.arrowSeen';

function startMouseGuide() {
  const replay = new URLSearchParams(location.search).get('guia') === '1';
  try {
    if (!replay && localStorage.getItem(storageKey)) return;
    localStorage.setItem(storageKey, '1');
  } catch {
    // The tour works for this visit if browser storage is unavailable.
  }

  const stops = [
    {
      target: '#workspace-nav a[data-profile-link="portafolio"]',
      title: 'Portafolio',
      message: 'Pulsa portafolio para ver los proyectos. Cada tarjeta se puede abrir para ver capturas y documentación.',
    },
    {
      target: '#search',
      fallback: '#workspace-nav a[data-profile-link="portafolio"]',
      title: 'Busca un proyecto',
      message: 'En portafolio puedes buscar por nombre o tecnología. Pulsa / para ir directo al buscador.',
    },
    {
      target: '#workspace-nav a[data-profile-link="sobre-mi"]',
      title: 'Las otras secciones',
      message: 'Pulsa sobre-mi para conocer a Ticonsky, certificaciones para ver sus cursos o conversemos para contactarlo.',
    },
    {
      target: '#palo-sleep',
      fallback: '#profile-toggle',
      title: 'Saluda a Palo',
      message: 'Abre el panel izquierdo y pulsa a Palo aka MAO, el gato junto a @ticonsky. Tiene sus propios comentarios.',
    },
    {
      target: '#pet-sprite',
      title: 'Despierta a Ticon',
      message: 'Pulsa a Ticon aka Triton, el perro de la esquina, para leer una curiosidad. La espada y la enredadera son fondos decorativos.',
    },
    {
      target: '#mode-switch',
      title: 'Prueba la terminal',
      message: 'Pulsa Friendly para cambiar a CLI y escribe help para ver los comandos. El sol o la luna de al lado cambia el tema.',
    },
  ];
  const guide = document.querySelector('#mouse-guide');
  const sprite = guide.querySelector('canvas');
  const arrow = guide.querySelector('.mouse-guide-arrow');
  const title = guide.querySelector('#mouse-guide-title');
  const message = guide.querySelector('#mouse-guide-message');
  const next = guide.querySelector('#mouse-guide-next');
  const listeners = new AbortController();
  const {signal} = listeners;
  const motion = matchMedia('(prefers-reduced-motion: no-preference)');
  let index = 0;
  let frame = 0;
  let travel;
  let pointedControl;

  const workspaceSize = new ResizeObserver(schedulePosition);
  workspaceSize.observe(document.querySelector('#workspace'));

  drawMouse(sprite);

  function position() {
    const stop = stops[index];
    const margin = 12;
    const gap = 61;
    const width = guide.offsetWidth;
    const height = guide.offsetHeight;
    const viewportWidth = document.documentElement.clientWidth;
    const viewportHeight = document.documentElement.clientHeight;
    const control = [stop.target, stop.fallback].filter(Boolean)
      .map(selector => document.querySelector(selector))
      .find(element => {
        if (!element || element.closest('[inert]')) return false;
        const rect = element.getBoundingClientRect();
        return rect.width > 0 && rect.top >= 0 && rect.bottom <= viewportHeight;
      });
    const anchor = control?.getBoundingClientRect();
    const below = anchor && anchor.bottom + gap + height + margin <= viewportHeight;
    const above = anchor && anchor.top - gap - height >= margin;
    const direction = below ? 'up' : above ? 'down' : '';
    const anchorX = direction ? anchor.left + anchor.width / 2 : margin + 48;
    const left = direction
      ? Math.max(margin, Math.min(anchorX - width / 2, viewportWidth - width - margin))
      : margin;
    const top = below ? anchor.bottom + gap : above ? anchor.top - gap - height
      : Math.max(margin, viewportHeight - height - 20);

    guide.dataset.arrow = direction;
    guide.style.left = `${left}px`;
    guide.style.top = `${top}px`;
    guide.style.setProperty('--arrow-x', `${anchorX - left}px`);
    guide.style.setProperty('--mouse-x', `${Math.max(35, Math.min(width - 35, anchorX - left))}px`);
    arrow.hidden = !direction;

    const target = direction ? control : undefined;
    if (target !== pointedControl) {
      pointedControl?.removeAttribute('data-mouse-guide-target');
      pointedControl = target;
      pointedControl?.setAttribute('data-mouse-guide-target', '');
    }
  }

  function schedulePosition() {
    cancelAnimationFrame(frame);
    frame = requestAnimationFrame(position);
  }

  function showStop() {
    const before = sprite.getBoundingClientRect();
    const stop = stops[index];
    title.textContent = t(stop.title);
    message.textContent = t(stop.message);
    const last = index === stops.length - 1;
    next.firstElementChild.hidden = last;
    next.lastElementChild.textContent = t(last ? 'Listo' : 'Siguiente pista');
    guide.hidden = false;
    travel?.cancel();
    position();
    if (!motion.matches) return;

    const after = sprite.getBoundingClientRect();
    const offset = before.width ? Math.max(-115, Math.min(115, before.left - after.left)) : -62;
    travel = sprite.animate([
      {transform: `translate(${offset}px, 2px) scale(.92, .86)`},
      {transform: `translate(${offset * .48}px, -12px) scale(1.04, .98)`, offset: .48},
      {transform: 'translate(0, 2px) scale(1.08, .9)', offset: .83},
      {transform: 'translate(0, 0) scale(1)'},
    ], {duration: 460, easing: 'cubic-bezier(.22,.72,.28,1)'});
  }

  function closeGuide() {
    const restoreFocus = guide.contains(document.activeElement);
    travel?.cancel();
    cancelAnimationFrame(frame);
    listeners.abort();
    workspaceSize.disconnect();
    guide.hidden = true;
    pointedControl?.removeAttribute('data-mouse-guide-target');
    if (restoreFocus) {
      const target = pointedControl || document.querySelector('#mode-switch');
      target.focus({preventScroll:true});
    }
  }

  guide.querySelector('#mouse-guide-close').addEventListener('click', closeGuide, {signal});
  next.addEventListener('click', () => {
    if (index === stops.length - 1) closeGuide();
    else {
      index++;
      showStop();
    }
  }, {signal});
  window.addEventListener('resize', schedulePosition, {signal});
  document.addEventListener('scroll', schedulePosition, {signal, capture:true, passive:true});
  window.addEventListener('hashchange', schedulePosition, {signal});
  document.addEventListener('keydown', event => {
    if (event.key === 'Escape' && guide.contains(document.activeElement)) closeGuide();
  }, {signal});
  document.fonts.ready.then(() => {
    if (!signal.aborted) schedulePosition();
  });

  showStop();
}

function drawMouse(canvas) {
  const pixels = [
    '....................kkk..kkk....',
    '...................kllk.kllk....',
    '..................klppkkppk.....',
    '..................klppkllkk.....',
    '..................kllklllllk....',
    '...........kkkkkkkllllllllllk...',
    '..pp.....kkssllllllllllllollk..',
    '.p..p...kssllllllllllllllloolkk.',
    '.p...p.kssllllllllllllllleeeepk.',
    '..p..pkssllllllllllllllleeeek...',
    '...ppksslllllllllllleeeeeek.....',
    '.....ksslllllllllleeeeeekk......',
    '.....ksssllllllleeeeekkk........',
    '......kksssssseeeekkk...........',
    '.......kkkppkkkppk..............',
    '..........kk...kk...............',
    '.......dddddddddddddddddd.......',
  ];
  const colors = {
    k:'#35283a', s:'#79697f', l:'#b2a4b4', e:'#f3deca',
    p:'#d88994', o:'#221c2f', d:'#17142160',
  };
  const ctx = canvas.getContext('2d');
  for (const [y, row] of pixels.entries()) {
    for (const [x, pixel] of [...row].entries()) {
      if (pixel === '.') continue;
      ctx.fillStyle = colors[pixel];
      ctx.fillRect(x, y, 1, 1);
    }
  }
}

startMouseGuide();
