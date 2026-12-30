// Never send the form, URL query string, fragment, free text or reference to Google.
(() => {
  const id = document.documentElement.dataset.ga;
  if (!id) return;
  const key = 'ha-statistics';
  const panel = document.querySelector('#statistics');
  const disable = 'ga-disable-' + id;
  let previousFocus;
  let allowed = false;
  let loaded = false;
  function enable() {
    allowed = true;
    window[disable] = false;
    if (loaded) return;
    loaded = true;
    window.dataLayer = window.dataLayer || [];
    function tag() { window.dataLayer.push(arguments); }
    tag('js', new Date());
    tag('config', id, {
      allow_google_signals: false, allow_ad_personalization_signals: false,
      page_location: location.origin + location.pathname, page_referrer: '',
    });
    const script = document.createElement('script');
    script.src = 'https://www.googletagmanager.com/gtag/js?id=' + id;
    script.async = true;
    document.head.append(script);
  }
  function refuse() {
    allowed = false;
    window[disable] = true;
    for (const cookie of document.cookie.split(';')) {
      const name = cookie.trim().split('=')[0];
      if (!/^_ga(?:_[A-Za-z0-9]+)?$/.test(name)) continue;
      for (const scope of ['', '; Domain=' + location.hostname, '; Domain=hughanthony.co.uk']) {
        document.cookie = name + '=; Max-Age=0; Path=/' + scope;
      }
    }
  }
  function choose(answer) {
    panel.hidden = true;
    if (answer === 'allowed') enable();
    else refuse();
  }
  for (const button of document.querySelectorAll('[data-cookie-settings]')) {
    button.addEventListener('click', () => {
      previousFocus = button;
      panel.hidden = false;
      panel.querySelector('button').focus();
    });
  }
  for (const button of panel.querySelectorAll('[data-answer]')) {
    button.addEventListener('click', () => {
      const choice = button.dataset.answer;
      try { localStorage.setItem(key, choice); } catch { /* Session only */ }
      choose(choice);
      previousFocus?.focus();
    });
  }
  window.addEventListener('storage', e => {
    if (e.key === key || e.key === null) choose(e.newValue);
  });
  function event(..._args) {
    if (allowed) window.dataLayer.push(arguments); // Fixed event names and placement only.
  }
  document.addEventListener('ha:enquiry-sent', () => event('event', 'generate_lead'));
  document.addEventListener('click', e => {
    const link = e.target.closest?.('a[href]');
    if (!allowed || !link) return;
    const href = link.getAttribute('href');
    const action = href.startsWith('tel:') ? 'phone_click' :
      href.startsWith('mailto:') ? 'email_click' :
      /capability-statement\.pdf(?:$|[?#])/i.test(href) ? 'capability_download' : '';
    if (action) event('event', action, {link_location: link.closest('footer') ? 'footer' : link.closest('header') ? 'header' : 'page'});
  });
  let choice;
  try { choice = localStorage.getItem(key); } catch { /* Wait for an explicit choice */ }
  if (choice === 'allowed' || choice === 'declined') choose(choice);
  else panel.hidden = false;
})();
