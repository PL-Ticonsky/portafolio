// Official Vercel collectors, loaded only on the canonical production host.
(() => {
  if (location.protocol !== 'https:' || location.hostname !== 'www.ticonsky.dev') return;

  // Keep query strings, fragments and unknown paths out of measurement URLs.
  // The portfolio uses one public document; no command, form or navigation state is sent.
  const beforeSend = (event) => event.type === 'event' ? null : ({ ...event, url: `${location.origin}/` });
  window.va = window.va || function () { (window.vaq = window.vaq || []).push(arguments); };
  window.si = window.si || function () { (window.siq = window.siq || []).push(arguments); };
  window.va('beforeSend', beforeSend);
  window.si('beforeSend', beforeSend);

  for (const src of ['/_vercel/insights/script.js', '/_vercel/speed-insights/script.js']) {
    if (document.querySelector(`script[src="${src}"]`)) continue;
    const script = document.createElement('script');
    script.src = src;
    script.defer = true;
    script.referrerPolicy = 'no-referrer';
    document.head.appendChild(script);
  }
})();
