import {translations} from './translations.js';

const languages = ['es', 'en', 'zh-Hans'];
const storageKey = 'ticonsky.language';

function readLanguage() {
 const requested = new URLSearchParams(location.search).get('lang');
 if (languages.includes(requested)) return requested;
 try {
  const saved = localStorage.getItem(storageKey);
  if (languages.includes(saved)) return saved;
 } catch {
  // The language in the URL still works when storage is unavailable.
 }
 return 'es';
}

export const language = readLanguage();

export function t(source, values = {}) {
 const index = languages.indexOf(language) - 1;
 const text = (Object.hasOwn(translations, source) ? translations[source][index] : undefined) ?? source;
 return Object.keys(values).length
  ? text.replace(/\{(\w+)\}/g, (token, key) => values[key] ?? token)
  : text;
}

function translatePage() {
 document.documentElement.lang = language;
 if (language === 'es') return;

 // Only the initial HTML is walked. Interactive content uses t() at render time.
 const walker = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT, {
  acceptNode: node => node.parentElement.closest('#language-menu, script, style, noscript, [aria-hidden="true"]')
   ? NodeFilter.FILTER_REJECT
   : NodeFilter.FILTER_ACCEPT
 });
 while (walker.nextNode()) {
  const node = walker.currentNode;
  const source = node.data.trim();
  const translated = t(source);
  if (source !== translated) node.data = node.data.replace(source, () => translated);
 }

 for (const attribute of ['aria-label', 'title', 'placeholder', 'alt', 'data-light-title', 'data-dark-title']) {
  for (const element of document.querySelectorAll(`[${attribute}]`)) {
   element.setAttribute(attribute, t(element.getAttribute(attribute)));
  }
 }
 for (const meta of document.querySelectorAll('meta[content]')) {
  meta.content = t(meta.content);
 }

 document.title = t(document.title);
}

translatePage();

const menu = document.querySelector('#language-menu');
if (menu) {
 const trigger = menu.querySelector('summary');
 const label = trigger.firstElementChild;
 const choices = [...menu.querySelectorAll('a[lang]')];
 const selected = choices.find(choice => choice.lang === language);
 label.lang = language;
 label.textContent = selected.textContent;
 trigger.setAttribute('aria-label', `${t('Idioma')} · ${label.textContent}`);
 selected.setAttribute('aria-current', 'true');
 menu.hidden = false;

 function updateLanguageLinks() {
  const url = new URL(location.href);
  for (const choice of choices) {
   url.searchParams.set('lang', choice.lang);
   choice.href = url.href;
  }
 }

 menu.addEventListener('toggle', () => {
  if (menu.open) updateLanguageLinks();
 });
 window.addEventListener('hashchange', updateLanguageLinks);

 menu.addEventListener('click', event => {
  const choice = event.target.closest('a[lang]');
  if (!choice || event.ctrlKey || event.metaKey || event.altKey || event.shiftKey) return;
  if (choice === selected) {
   event.preventDefault();
   menu.open = false;
   trigger.focus();
   return;
  }
  updateLanguageLinks();
  try {
   localStorage.setItem(storageKey, choice.lang);
  } catch {
   // The next page reads the language from the URL.
  }
 });

 menu.addEventListener('keydown', event => {
  if (event.key === 'Escape' && menu.open) {
   event.preventDefault();
   menu.open = false;
   trigger.focus();
  } else if (event.key === 'ArrowDown' || event.key === 'ArrowUp') {
   event.preventDefault();
   menu.open = true;
   const index = choices.indexOf(document.activeElement);
   const direction = event.key === 'ArrowDown' ? 1 : -1;
   const next = (index + direction + choices.length) % choices.length;
   (index < 0 ? selected : choices[next]).focus();
  }
 });

 menu.addEventListener('focusout', event => {
  if (event.relatedTarget && !menu.contains(event.relatedTarget)) menu.open = false;
 });
 document.addEventListener('pointerdown', event => {
  if (menu.open && !menu.contains(event.target)) menu.open = false;
 });
 updateLanguageLinks();
}

const home = document.querySelector('.not-found-message a');
if (home && (language !== 'es' || new URLSearchParams(location.search).has('lang'))) {
 const url = new URL(home.href);
 url.searchParams.set('lang', language);
 home.href = url.href;
}
