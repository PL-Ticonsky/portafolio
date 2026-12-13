import {t} from '../i18n/i18n.js';

export function mountLauncher(actions, beforeOpen) {
  const dialog = document.querySelector('#launcher');
  const search = dialog.querySelector('input');
  const results = dialog.querySelector('ul');
  const normalize = text => text.normalize('NFD').replace(/\p{M}/gu,'').toLowerCase();
  let current = 0;
  let matches = [];
  function select(index) {
    if (!matches.length) return;
    current = (index + matches.length) % matches.length;
    for (const item of results.children) item.setAttribute('aria-selected',item===results.children[current]);
    const item = results.children[current];
    search.setAttribute('aria-activedescendant', item.id);
    item.scrollIntoView({block:'nearest'});
  }
  function run(index) {
    if (!matches[index]) return;
    dialog.close();
    matches[index].run();
  }
  function render() {
    const terms = normalize(search.value).trim().split(/\s+/);
    matches = actions.filter(({name,keywords,group}) => {
      const text = normalize([name,keywords,group].join(' '));
      return terms.every(word=>text.includes(word));
    });
    search.removeAttribute('aria-activedescendant');
    results.replaceChildren(...matches.map(({name,group},index)=>{
      const li = document.createElement('li');
      li.id = 'action-'+index;
      li.setAttribute('role','option');
      li.textContent = name;
      const hint = document.createElement('small');
      hint.textContent = group;
      li.append(hint);
      li.onclick = () => run(index);
      return li;
    }));
    dialog.querySelector('[role=status]').textContent = matches.length ? '' : t('Sin resultados');
    select(0);
  }
  function open() {
    if (document.querySelector('dialog[open], .shell[data-profile-modal]')) return;
    beforeOpen();
    dialog.showModal();
    search.value = '';
    render();
    search.focus();
  }
  document.querySelector('#quick-open').onclick = open;
  document.addEventListener('keydown', event => {
    if ((event.ctrlKey || event.metaKey) && event.key.toLowerCase()==='k' && !event.isComposing) {
      event.preventDefault();
      if (dialog.open) dialog.close();
      else open();
    }
  });
  search.oninput = render;
  search.onkeydown = event => {
    if (event.isComposing) return;
    if (event.key==='Enter') run(current);
    else if (event.key==='ArrowUp') select(current-1);
    else if (event.key==='ArrowDown') select(current+1);
    else return;
    event.preventDefault();
  };
}
