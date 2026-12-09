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
  acceptNode: node => node.parentElement.closest('select, script, style, noscript, [aria-hidden="true"]')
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

const selector = document.querySelector('#language-switch');
if (selector) {
 selector.value = language;
 selector.hidden = false;
 selector.addEventListener('change', () => {
  if (!languages.includes(selector.value)) return;
  const url = new URL(location.href);
  url.searchParams.set('lang', selector.value);
  try {
   localStorage.setItem(storageKey, selector.value);
  } catch {
   // The next page reads the language from the URL.
  }
  location.assign(url);
 });
}

const home = document.querySelector('.not-found-message a');
if (home && (language !== 'es' || new URLSearchParams(location.search).has('lang'))) {
 const url = new URL(home.href);
 url.searchParams.set('lang', language);
 home.href = url.href;
}
