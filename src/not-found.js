import {language} from './i18n/i18n.js';

const terminal = document.querySelector('.not-found-message a:last-child');
const route = new URL(terminal.href);
route.searchParams.set('lang', language);
terminal.href = route.href;
import {drawPalo, drawTicon} from './pets/pet-sprites.js?v=1';

drawPalo(document.querySelector('#not-found-palo'), 0);
drawTicon(document.querySelector('#not-found-ticon'));
