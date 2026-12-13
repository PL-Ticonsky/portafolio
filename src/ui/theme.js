(() => {
  const root = document.documentElement;
  const storageKey = 'ticonsky.theme';
  const browserColor = document.querySelector('meta[name="theme-color"]');
  let initialTheme = 'dark';

  try {
    if (localStorage.getItem(storageKey) === 'light') initialTheme = 'light';
  } catch {
    // The theme can still be changed for this page.
  }

  function applyTheme(theme) {
    root.dataset.theme = theme;
    browserColor.content = theme === 'light' ? '#f5f6ff' : '#181927';
  }

  applyTheme(initialTheme);

  document.addEventListener('DOMContentLoaded', () => {
    const toggle = document.querySelector('#theme-switch');
    if (!toggle) return;
    const icon = toggle.querySelector('span');

    function updateControl() {
      const light = root.dataset.theme === 'light';
      toggle.setAttribute('aria-pressed', String(light));
      toggle.setAttribute('aria-label', light ? toggle.dataset.darkTitle : toggle.dataset.lightTitle);
      toggle.title = light ? toggle.dataset.darkTitle : toggle.dataset.lightTitle;
      icon.textContent = light ? '☼' : '☾';
    }

    toggle.addEventListener('click', () => {
      const theme = root.dataset.theme === 'light' ? 'dark' : 'light';
      applyTheme(theme);
      updateControl();
      try {
        localStorage.setItem(storageKey, theme);
      } catch {
        // The current theme remains active until the page is reloaded.
      }
    });

    updateControl();
  }, {once:true});
})();
