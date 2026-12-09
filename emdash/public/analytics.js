/*
 * Visitor statistics (Google Analytics 4), switched on only when both are true:
 *   1. a measurement ID is set for the site (GA_MEASUREMENT_ID in src/lib/site.ts), and
 *   2. the visitor has chosen "Allow" in the banner this script shows.
 * Until then nothing is loaded from Google and no cookie is set. The visitor's answer is kept
 * in the browser's local storage under "ha-statistics".
 *
 * Events, as set out in the SEO report:
 *   generate_lead        the enquiry form was saved (sent by the contact page, never on a click)
 *   phone_click          a telephone link was used
 *   email_click          an email link was used
 *   capability_download  the capability statement PDF was opened or downloaded
 */
(() => {
  const ID = document.documentElement.dataset.ga || '';
  const KEY = 'ha-statistics';
  const read = () => { try { return localStorage.getItem(KEY); } catch { return null; } };
  const write = value => { try { localStorage.setItem(KEY, value); } catch { /* private mode: ask again next visit */ } };

  let loaded = false;
  function load() {
    if (loaded || !ID) return;
    loaded = true;
    window.dataLayer = window.dataLayer || [];
    window.gtag = function () { window.dataLayer.push(arguments); };
    window.gtag('js', new Date());
    window.gtag('config', ID);
    const s = document.createElement('script');
    s.async = true;
    s.src = 'https://www.googletagmanager.com/gtag/js?id=' + encodeURIComponent(ID);
    document.head.appendChild(s);
  }

  /** Send an event. Does nothing unless statistics are switched on and allowed. */
  window.haTrack = (name, params) => {
    if (!ID || read() !== 'allowed') return;
    load();
    window.gtag('event', name, params || {});
  };

  const place = el => el.closest('header') ? 'header' : el.closest('footer') ? 'footer' : 'page';
  document.addEventListener('click', e => {
    const link = e.target instanceof Element ? e.target.closest('a[href]') : null;
    if (!link) return;
    const href = link.getAttribute('href') || '';
    if (href.startsWith('tel:')) window.haTrack('phone_click', { link_location: place(link) });
    else if (href.startsWith('mailto:')) window.haTrack('email_click', { link_location: place(link) });
    else if (/capability-statement\.pdf(?:$|[?#])/i.test(href)) window.haTrack('capability_download', { link_location: place(link), file_name: href.split('/').pop() });
  });

  let banner = null;
  function ask() {
    if (!ID) return;
    if (banner) { banner.hidden = false; banner.querySelector('button').focus(); return; }
    banner = document.createElement('section');
    banner.className = 'stats-ask';
    banner.setAttribute('aria-label', 'Visitor statistics');
    banner.innerHTML =
      '<p><b>May we count your visit?</b> With your agreement we use Google Analytics to see which pages lead to enquiries. It sets cookies. ' +
      '<a href="/privacy">Privacy &amp; cookies</a></p>' +
      '<div><button type="button" data-answer="allowed">Allow</button><button type="button" data-answer="declined">No thanks</button></div>';
    banner.addEventListener('click', e => {
      const answer = e.target instanceof Element ? e.target.closest('button')?.dataset.answer : null;
      if (!answer) return;
      write(answer);
      banner.hidden = true;
      if (answer === 'allowed') load();
    });
    document.body.appendChild(banner);
  }

  document.querySelectorAll('[data-cookie-settings]').forEach(button => button.addEventListener('click', ask));

  if (!ID) return;
  const answer = read();
  if (answer === 'allowed') load();
  else if (answer !== 'declined') ask();
})();
