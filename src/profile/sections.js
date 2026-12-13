import {t} from '../i18n/i18n.js';
import {credentials, aboutStories, contactLinks} from './profile.js?v=fotos-perfil-3';
import {drawPalo, drawTicon} from '../pets/pet-sprites.js?v=1';
import '../art/collectibles.js';

const email = contactLinks.find(link => link.href.startsWith('mailto:'));
const draft = {subject:'', body:''};

function heading(titleId, page, label) {
  return `<p class="overline">${t(label)}</p>
    <h2 id="${titleId}" tabindex="-1">${t(page.name)}<span>.</span></h2>`;
}

function about(page, id, figures) {
  const [park, palo, triton, portrait] = aboutStories;
  return `<div class="bio-grid">
    <div class="bio-text">
      ${heading(id,page,'Bogotá, Colombia')}
      ${page.intro.map(line=>`<p>${t(line)}</p>`).join('')}
      <a class="inline-link" href="#mode=friendly&page=conversemos">${t('Conversemos')} ↗</a>
    </div>
    <div class="portrait">
      <div class="case-gallery">${figures([park,portrait])}</div>
      <about-sparks aria-hidden="true"></about-sparks>
      <button type="button" class="swap-photo" aria-label="${t('Cambiar foto')}">⇄</button>
    </div>
  </div>
  <section class="roommates">
    <h3>${t('Mis compañeros de escritorio')}<span>.</span></h3>
    <div class="pet-album">${[palo,triton].map((pet,i)=>`<article>
      <div class="case-gallery">${figures([pet])}</div>
      <div class="pet-bio">
        <h4>${t(pet.title)}</h4>
        <p>${t(pet.description)}</p>
        <button data-greet="${i}" aria-label="${t(i ? 'Despierta a Ticon' : 'Saluda a Palo')}" type="button">
          <canvas width="${i?76:60}" height="${i?32:30}" aria-hidden="true"></canvas>
          ${t(i ? 'Despierta a Ticon' : 'Saluda a Palo')} ↗
        </button>
      </div>
    </article>`).join('')}</div>
    <p>${t(portrait.description)}</p>
  </section>`;
}

function studies(page, id, figures) {
  const hours = credentials.reduce((sum,item)=>sum + (item.hours || 0),0);
  return `<header class="study-header">
    <div>${heading(id,page,'Formación')}
      <p>${t('{count} cursos',{count:credentials.filter(item=>item.type==='course').length})} · ${t('{count} horas',{count:hours})}</p>
    </div>
    <pixel-award aria-hidden="true"></pixel-award>
  </header>
  <div class="study-layout">
    <div class="study-trail">
      ${credentials.map((item,i)=>`<button type="button" data-course="${i}" aria-pressed="${i === 0}">
        <span class="trail-dot">${String(credentials.length-i).padStart(2,'0')}</span>
        <span><small>${t(item.date || '')}</small>
          <strong>${t(item.title)}</strong>
          ${item.issuer} · ${item.hours ? t('{count} horas',{count:item.hours}) : t('Certificado')}
        </span>
      </button>`).join('')}
    </div>
    <div class="study-preview">
      ${credentials.map((item,i)=>`<article class="credential-card" ${i?'hidden':''}>
        <div class="case-gallery">${item.preview ? figures([{src:item.preview,alt:item.title,caption:item.title}]) : ''}</div>
        <div><strong>${item.issuer}</strong>
        ${item.preview ? `<a href="${item.preview}" download>${t('Descargar')} ↓</a>` : ''}
        </div>
        ${item.description?`<p>${t(item.description)}</p>`:''}
      </article>`).join('')}
    </div>
  </div>`;
}

function contact(page, id) {
  return `<div class="letter-layout">
    <div class="address-book">
      <div class="signal" aria-hidden="true"><contact-sparks></contact-sparks><contact-sword></contact-sword></div>
      ${heading(id,page,'Información de contacto')}
      <ul>${contactLinks.map(({label,href})=>`<li>
        <a href="${href}" ${href.startsWith('https:')?'target="_blank" rel="noopener noreferrer"':''}>${t(label)} <span>↗</span></a>
        ${href===email.href?`<button type="button" data-copy-email aria-live="polite">${t('Copiar')}</button>`:''}
      </li>`).join('')}</ul>
    </div>
    <form class="letter">
      <header><strong>${t('Nuevo mensaje')}</strong><pixel-mail aria-hidden="true"></pixel-mail></header>
      <label>${t('Asunto')}<input name="subject" required maxlength="120" placeholder="${t('¿De qué quieres hablar?')}"></label>
      <label>${t('Mensaje')}<textarea name="body" required rows="6" maxlength="1000" placeholder="${t('Hola, Josué…')}"></textarea></label>
      <button type="submit">${t('Abrir mi correo')} ↗</button>
      <small>${t('Se abrirá tu aplicación de correo con el borrador. Tú decides cuándo enviarlo.')}</small>
    </form>
  </div>`;
}

function mailLink(address, values) {
  return address+'?subject='+encodeURIComponent(values.subject.trim())+'&body='+encodeURIComponent(values.body.trim());
}

export function renderSection(page, target, id, figures) {
  target.dataset.section = page.id;
  target.innerHTML = ({'sobre-mi':about,certificaciones:studies,conversemos:contact})[page.id](page,id,figures);
  const swap = target.querySelector('.swap-photo');
  if (swap) {
    swap.onclick = () => swap.closest('.portrait').classList.toggle('swapped');
    for (const button of target.querySelectorAll('[data-greet]')) {
      const dog = button.dataset.greet === '1';
      (dog ? drawTicon : drawPalo)(button.querySelector('canvas'),0);
      button.onclick = event => {
        event.stopPropagation();
        if (dog) {
          document.querySelector('#pet-sprite').scrollIntoView({block:'end'});
          document.querySelector('#pet-sprite').click();
        }
        else {
          if (document.querySelector('#profile-panel').inert) document.querySelector('#profile-toggle').click();
          document.querySelector('#palo-sleep').click();
        }
      };
    }
  }
  for (const button of target.querySelectorAll('[data-course]')) {
    button.onclick = () => {
      for (const other of target.querySelectorAll('[data-course]')) other.setAttribute('aria-pressed', other===button);
      const cards = target.querySelectorAll('.credential-card');
      cards.forEach((card,i)=>{card.hidden = i!==Number(button.dataset.course);});
      const active = cards[button.dataset.course];
      if (active.getBoundingClientRect().top > innerHeight*.78) active.scrollIntoView({block:'center'});
    };
  }
  const form = target.querySelector('.letter');
  if (!form) return;
  function fill() {
    for (const name of Object.keys(draft)) form.elements[name].value = draft[name];
  }
  fill();
  form.oninput = event => {
    draft[event.target.name] = event.target.value;
    event.target.setCustomValidity('');
    for (const other of document.querySelectorAll('.letter')) {
      if (other!==form) {
        other.elements[event.target.name].value = event.target.value;
        other.elements[event.target.name].setCustomValidity('');
      }
    }
  };
  form.onsubmit = event => {
    event.preventDefault();
    for (const field of [form.elements.subject,form.elements.body]) {
      if (!field.value.trim()) {
        field.setCustomValidity(t('Escribe un texto.'));
        field.reportValidity();
        return;
      }
    }
    location.href = mailLink(email.href,{subject:form.elements.subject.value,body:form.elements.body.value});
  };
  const copy = target.querySelector('[data-copy-email]');
  copy.onclick = async () => {
    try {
      await navigator.clipboard.writeText(email.label);
      copy.textContent = t('Copiado');
      setTimeout(()=>{copy.textContent=t('Copiar');},1800);
    } catch {
      const range = document.createRange();
      range.selectNodeContents(copy.previousElementSibling.firstChild);
      getSelection().removeAllRanges();
      getSelection().addRange(range);
    }
  };
}
