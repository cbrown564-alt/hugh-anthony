(() => {
  const MAX_FILES = 5;
  const MAX_FILE_BYTES = 10 * 1024 * 1024;
  const MAX_TOTAL_BYTES = 15 * 1024 * 1024;
  const ALLOWED_EXTS = new Set(['.pdf', '.doc', '.docx', '.xls', '.xlsx', '.csv', '.dwg', '.dxf', '.zip', '.jpg', '.jpeg', '.png', '.webp', '.txt']);
  const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

  const INTENT_CONFIG = {
    tender: {
      title: 'Tender & package enquiry',
      sub: 'Share drawings, a window schedule or tender portal link for commercial, heritage and estate packages across London and the South East.',
      submitLabel: 'Send tender enquiry',
      msgLabel: 'Project scope, approximate scale and target dates',
      msgPlaceholder: 'e.g. External masonry decoration and 40 timber sash windows, scaffold access, tender return 15 January',
      msgRequired: true,
      companyRequired: true,
      uploadLabel: 'Attach tender pack, drawings or window schedule',
    },
    visit: {
      title: 'Arrange a site visit or advice',
      sub: 'Request a site survey across London and the South East, early budget guidance, or a direct call from our estimating team.',
      submitLabel: 'Request site visit',
      msgLabel: 'Outline brief and building details',
      msgPlaceholder: 'e.g. Grade II listed terrace in SW1, external sash overhaul and masonry redecoration planned for spring',
      msgRequired: true,
      companyRequired: false,
      uploadLabel: 'Attach site photos or outline drawings',
    },
    pqq: {
      title: 'Pre-qualification & compliance pack',
      sub: 'Download our Capability Statement immediately or request up-to-date certificates, insurance schedules and RAMS—usually issued the same day.',
      submitLabel: 'Request PQQ pack',
      msgLabel: 'Additional notes',
      msgPlaceholder: 'e.g. Any specific insurer limits, portal ID or return deadline we should know about',
      msgRequired: false,
      companyRequired: true,
      uploadLabel: 'Attach your blank PQQ questionnaire',
    },
  };

  const TRADE_LABELS = {
    'painting-decorating': 'Painting & decorating',
    'carpentry-joinery': 'Carpentry & joinery',
    'windows': 'Window refurbishment',
    'timber-repairs': 'Timber repairs',
    'heritage-conservation': 'Heritage & conservation',
    'specialist-finishes': 'Specialist finishes',
  };

  // Live UK office availability indicator
  const statusEl = document.getElementById('office-status');
  const statusText = document.getElementById('office-status-text');
  if (statusEl && statusText) {
    try {
      const parts = new Intl.DateTimeFormat('en-GB', {
        timeZone: 'Europe/London',
        weekday: 'short',
        hour: '2-digit',
        minute: '2-digit',
        hour12: false,
      }).formatToParts(new Date());
      const get = type => parts.find(p => p.type === type)?.value || '';
      const day = get('weekday');
      const mins = Number(get('hour')) * 60 + Number(get('minute'));
      const isWeekday = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri'].includes(day);
      const isOpen = isWeekday && mins >= 8 * 60 + 30 && mins < 17 * 60 + 30;
      statusEl.classList.toggle('is-open', isOpen);
      statusText.textContent = isOpen
        ? 'Office open now · Mon–Fri 8.30–5.30'
        : 'Telephone · Mon–Fri 8.30–5.30 (UK)';
    } catch {
      // Keep default text
    }
  }

  // Copy email helper
  const copyEmailBtn = document.getElementById('copy-email');
  copyEmailBtn?.addEventListener('click', async () => {
    const ok = await copyText(copyEmailBtn.dataset.copy || 'info@hughanthony.co.uk');
    if (ok) {
      copyEmailBtn.classList.add('is-copied');
      copyEmailBtn.textContent = 'Copied';
      setTimeout(() => {
        copyEmailBtn.classList.remove('is-copied');
        copyEmailBtn.textContent = 'Copy email';
      }, 2400);
    }
  });

  // Form elements
  const form = document.getElementById('enq');
  const sent = document.getElementById('sent');
  const submitBtn = document.getElementById('enq-submit');
  const errorBanner = document.getElementById('form-errors');
  const intentInput = document.getElementById('f-intent');
  const projectRefInput = document.getElementById('f-project-ref');
  const panelTitle = document.getElementById('panel-title');
  const panelSub = document.getElementById('panel-sub');
  const pqqQuick = document.getElementById('pqq-quick');
  const coInput = document.getElementById('f-co');
  const coReqMark = document.getElementById('co-req-mark');
  const coOptNote = document.getElementById('co-opt-note');
  const msgInput = document.getElementById('f-msg');
  const msgLabelText = document.getElementById('msg-label-text');
  const msgReqMark = document.getElementById('msg-req-mark');
  const msgOptNote = document.getElementById('msg-opt-note');
  const uploadLabel = document.getElementById('upload-label');
  const contextBanner = document.getElementById('context-banner');
  const contextText = document.getElementById('context-text');
  const contextClear = document.getElementById('context-clear');
  const tablist = document.querySelector('.intent-tabs');
  const tabs = [...document.querySelectorAll('.intent-tabs [role="tab"]')];
  const scopedBlocks = [...form.querySelectorAll('[data-intents]')];
  const dropzone = document.getElementById('dropzone');
  const fileInput = document.getElementById('f-files');
  const fileList = document.getElementById('file-list');
  const turnstileSlot = document.getElementById('turnstile-slot');

  let activeIntent = 'tender';
  let selectedFiles = [];
  let isSubmitting = false;

  // Optional Cloudflare Turnstile loader (activates automatically once data-sitekey is populated)
  if (turnstileSlot && turnstileSlot.dataset.sitekey) {
    turnstileSlot.hidden = false;
    const widget = document.createElement('div');
    widget.className = 'cf-turnstile';
    widget.dataset.sitekey = turnstileSlot.dataset.sitekey;
    widget.dataset.theme = 'dark';
    turnstileSlot.append(widget);
    const script = document.createElement('script');
    script.src = 'https://challenges.cloudflare.com/turnstile/v0/api.js';
    script.async = true;
    script.defer = true;
    document.head.append(script);
  }

  function setIntent(intent, moveFocus = false) {
    if (!INTENT_CONFIG[intent]) intent = 'tender';
    activeIntent = intent;
    intentInput.value = intent;
    const cfg = INTENT_CONFIG[intent];

    tabs.forEach(tab => {
      const selected = tab.dataset.intent === intent;
      tab.setAttribute('aria-selected', String(selected));
      tab.setAttribute('tabindex', selected ? '0' : '-1');
      if (selected && moveFocus) tab.focus();
    });

    panelTitle.textContent = cfg.title;
    panelSub.textContent = cfg.sub;
    submitBtn.textContent = cfg.submitLabel;
    pqqQuick.hidden = intent !== 'pqq';

    coInput.required = cfg.companyRequired;
    coReqMark.hidden = !cfg.companyRequired;
    coOptNote.hidden = cfg.companyRequired;

    msgLabelText.textContent = cfg.msgLabel;
    msgInput.placeholder = cfg.msgPlaceholder;
    msgInput.required = cfg.msgRequired;
    msgReqMark.hidden = !cfg.msgRequired;
    msgOptNote.hidden = cfg.msgRequired;

    uploadLabel.textContent = '';
    uploadLabel.append(document.createTextNode(`${cfg.uploadLabel} `));
    const optSpan = document.createElement('span');
    optSpan.textContent = '(optional)';
    uploadLabel.append(optSpan);

    scopedBlocks.forEach(block => {
      const intents = (block.dataset.intents || '').split(/\s+/);
      block.hidden = !intents.includes(intent);
    });

    clearErrors();
  }

  tabs.forEach(tab => {
    tab.addEventListener('click', () => setIntent(tab.dataset.intent));
  });

  tablist?.addEventListener('keydown', e => {
    const idx = tabs.indexOf(document.activeElement);
    if (idx === -1) return;
    let next = -1;
    if (e.key === 'ArrowRight') next = (idx + 1) % tabs.length;
    else if (e.key === 'ArrowLeft') next = (idx - 1 + tabs.length) % tabs.length;
    else if (e.key === 'Home') next = 0;
    else if (e.key === 'End') next = tabs.length - 1;
    if (next !== -1) {
      e.preventDefault();
      setIntent(tabs[next].dataset.intent, true);
    }
  });

  // Read context-aware deep-link parameters (?intent=tender|visit|pqq&trade=windows,timber-repairs&ref=Stornoway+House)
  function applyUrlParams() {
    const params = new URLSearchParams(window.location.search);
    const paramIntent = (params.get('intent') || '').toLowerCase();
    const paramTrades = (params.get('trade') || '')
      .split(',')
      .map(s => s.trim().toLowerCase())
      .filter(Boolean);
    const paramRef = (params.get('ref') || '').trim().slice(0, 140);

    if (INTENT_CONFIG[paramIntent]) {
      setIntent(paramIntent);
    } else {
      setIntent('tender');
    }

    const matchedTradeLabels = [];
    if (paramTrades.length) {
      form.querySelectorAll('input[name="services"][data-trade]').forEach(cb => {
        if (paramTrades.includes(cb.dataset.trade)) {
          cb.checked = true;
          matchedTradeLabels.push(TRADE_LABELS[cb.dataset.trade] || cb.value);
        }
      });
    }

    if (paramRef) {
      projectRefInput.value = paramRef;
    }

    const notes = [];
    if (paramRef) notes.push(paramRef);
    if (matchedTradeLabels.length) notes.push(matchedTradeLabels.join(', '));
    if (!notes.length && paramIntent === 'pqq') {
      notes.push('Pre-qualification & compliance certificates');
    }

    if (notes.length) {
      contextText.textContent = '';
      contextText.append(document.createTextNode('Pre-filled from '));
      const strong = document.createElement('strong');
      strong.textContent = notes.join(' · ');
      contextText.append(strong, document.createTextNode(' — adjust any selections below.'));
      contextBanner.hidden = false;
    }
  }

  contextClear?.addEventListener('click', () => {
    contextBanner.hidden = true;
    projectRefInput.value = '';
    form.querySelectorAll('input[name="services"]').forEach(cb => { cb.checked = false; });
    if (window.history && window.history.replaceState) {
      window.history.replaceState({}, '', window.location.pathname);
    }
  });

  // File dropzone management
  function addFiles(incoming) {
    setFieldError('attachments', '');
    const next = [...selectedFiles];
    let total = next.reduce((sum, f) => sum + f.size, 0);

    for (const file of incoming) {
      if (next.length >= MAX_FILES) {
        setFieldError('attachments', `Maximum ${MAX_FILES} files attached. Paste a tender portal link below for larger drawing packs.`);
        break;
      }
      const ext = file.name.includes('.') ? file.name.slice(file.name.lastIndexOf('.')).toLowerCase() : '';
      if (!ALLOWED_EXTS.has(ext)) {
        setFieldError('attachments', `"${file.name}" is not a supported file type. Allowed: PDF, Word, Excel, DWG/DXF, ZIP, JPG, PNG.`);
        continue;
      }
      if (file.size > MAX_FILE_BYTES) {
        setFieldError('attachments', `"${file.name}" exceeds the 10 MB per-file limit. Use the tender portal link field for larger files.`);
        continue;
      }
      if (total + file.size > MAX_TOTAL_BYTES) {
        setFieldError('attachments', 'Combined files exceed the 15 MB limit. Please use the tender portal link field for larger drawing sets.');
        break;
      }
      if (!next.some(f => f.name === file.name && f.size === file.size)) {
        next.push(file);
        total += file.size;
      }
    }

    selectedFiles = next;
    fileInput.value = '';
    renderFileList();
  }

  function renderFileList() {
    fileList.textContent = '';
    if (!selectedFiles.length) {
      fileList.hidden = true;
      return;
    }
    selectedFiles.forEach((file, index) => {
      const li = document.createElement('li');
      const info = document.createElement('span');
      info.className = 'file-name';
      info.textContent = file.name;
      const size = document.createElement('span');
      size.className = 'file-size';
      size.textContent = formatBytes(file.size);
      info.append(size);

      const removeBtn = document.createElement('button');
      removeBtn.type = 'button';
      removeBtn.className = 'file-remove';
      removeBtn.textContent = 'Remove';
      removeBtn.setAttribute('aria-label', `Remove ${file.name}`);
      removeBtn.addEventListener('click', () => {
        selectedFiles.splice(index, 1);
        setFieldError('attachments', '');
        renderFileList();
      });

      li.append(info, removeBtn);
      fileList.append(li);
    });
    fileList.hidden = false;
  }

  fileInput?.addEventListener('change', () => {
    if (fileInput.files?.length) addFiles([...fileInput.files]);
  });

  if (dropzone) {
    ['dragenter', 'dragover'].forEach(ev => {
      dropzone.addEventListener(ev, e => {
        e.preventDefault();
        dropzone.classList.add('is-dragover');
      });
    });
    ['dragleave', 'drop'].forEach(ev => {
      dropzone.addEventListener(ev, e => {
        e.preventDefault();
        dropzone.classList.remove('is-dragover');
      });
    });
    dropzone.addEventListener('drop', e => {
      const files = [...(e.dataTransfer?.files || [])];
      if (files.length) addFiles(files);
    });
  }

  // Inline validation helpers
  const FIELD_MAP = {
    name: document.getElementById('f-name'),
    company: document.getElementById('f-co'),
    email: document.getElementById('f-email'),
    message: document.getElementById('f-msg'),
    portal_url: document.getElementById('f-portal'),
    attachments: document.getElementById('f-files'),
  };

  function setFieldError(key, msg) {
    const errEl = document.getElementById(`err-${key}`);
    const input = FIELD_MAP[key];
    if (errEl) {
      errEl.textContent = msg || '';
      errEl.hidden = !msg;
    }
    if (input) {
      if (msg) {
        input.setAttribute('aria-invalid', 'true');
        if (errEl) input.setAttribute('aria-describedby', errEl.id);
      } else {
        input.removeAttribute('aria-invalid');
      }
    }
  }

  function clearErrors() {
    errorBanner.hidden = true;
    errorBanner.textContent = '';
    ['name', 'company', 'email', 'message', 'pqq_docs', 'portal_url', 'attachments'].forEach(k => setFieldError(k, ''));
  }

  form.addEventListener('input', e => {
    const name = e.target?.name;
    if (name) setFieldError(name, '');
    if (!errorBanner.hidden) errorBanner.hidden = true;
  });
  form.addEventListener('change', e => {
    if (e.target?.name === 'pqq_docs') setFieldError('pqq_docs', '');
  });

  function collectEnquiry() {
    const val = id => (document.getElementById(id)?.value || '').trim();
    const checked = name =>
      [...form.querySelectorAll(`input[name="${name}"]:checked`)]
        .filter(el => !el.closest('[hidden]'))
        .map(el => el.value.trim())
        .filter(Boolean);

    const roleEl = form.querySelector('input[name="role"]:checked');
    const role = roleEl && !roleEl.closest('[hidden]') ? roleEl.value : '';

    return {
      intent: activeIntent,
      intentLabel: INTENT_CONFIG[activeIntent].title,
      name: val('f-name'),
      company: val('f-co'),
      email: val('f-email'),
      phone: val('f-phone'),
      role,
      services: activeIntent === 'pqq' ? [] : checked('services'),
      context: activeIntent === 'tender' ? checked('context') : [],
      pqqDocs: activeIntent === 'pqq' ? checked('pqq_docs') : [],
      location: activeIntent === 'pqq' ? '' : val('f-loc'),
      returnDate: activeIntent === 'tender' ? val('f-return-date') : '',
      visitTiming: activeIntent === 'visit' ? val('f-visit-timing') : '',
      pqqRef: activeIntent === 'pqq' ? val('f-pqq-ref') : '',
      portalUrl: activeIntent === 'visit' ? '' : val('f-portal'),
      projectRef: val('f-project-ref'),
      message: val('f-msg'),
      files: [...selectedFiles],
    };
  }

  function validateEnquiry(d) {
    const errors = {};
    if (!d.name) errors.name = 'Please enter your name.';
    if (INTENT_CONFIG[d.intent].companyRequired && !d.company) {
      errors.company = 'Please enter your organisation or company name.';
    }
    if (!d.email || !EMAIL_RE.test(d.email)) {
      errors.email = 'Please enter a valid email address.';
    }
    if (INTENT_CONFIG[d.intent].msgRequired && !d.message) {
      errors.message =
        d.intent === 'tender'
          ? 'Please share an outline of the scope, approximate scale or target dates.'
          : 'Please share a brief overview of the building and what you would like us to assess.';
    }
    if (d.intent === 'pqq' && !d.pqqDocs.length && !d.message) {
      errors.pqq_docs = 'Please tick at least one document above or add a note below.';
    }
    if (d.portalUrl) {
      try {
        const u = new URL(d.portalUrl);
        if (u.protocol !== 'https:' && u.protocol !== 'http:') throw new Error();
      } catch {
        errors.portal_url = 'Please enter a full link starting with https:// or http://';
      }
    }
    return errors;
  }

  function formatPlainSummary(d, reference) {
    return [
      reference ? `Reference: ${reference}` : null,
      `Enquiry type: ${d.intentLabel}`,
      `Name: ${d.name}`,
      d.company ? `Organisation: ${d.company}` : null,
      d.role ? `Role: ${d.role}` : null,
      `Email: ${d.email}`,
      d.phone ? `Telephone: ${d.phone}` : null,
      d.projectRef ? `Referred from: ${d.projectRef}` : null,
      d.services.length ? `Trades: ${d.services.join(', ')}` : null,
      d.location ? `Site location: ${d.location}` : null,
      d.returnDate ? `Tender return date: ${d.returnDate}` : null,
      d.visitTiming ? `Preferred timing: ${d.visitTiming}` : null,
      d.context.length ? `Site context: ${d.context.join(', ')}` : null,
      d.pqqDocs.length ? `Documents requested: ${d.pqqDocs.join(', ')}` : null,
      d.pqqRef ? `Portal / reference: ${d.pqqRef}` : null,
      d.portalUrl ? `Tender link: ${d.portalUrl}` : null,
      d.files.length ? `Attachments: ${d.files.map(f => `${f.name} (${formatBytes(f.size)})`).join(', ')}` : null,
      d.message ? '' : null,
      d.message ? 'Scope & notes:' : null,
      d.message || null,
    ].filter(line => line !== null).join('\n');
  }

  function showValidationErrors(errors, summaryMsg) {
    clearErrors();
    let firstFocus = null;
    for (const [key, msg] of Object.entries(errors)) {
      setFieldError(key, msg);
      if (!firstFocus && FIELD_MAP[key]) firstFocus = FIELD_MAP[key];
    }
    errorBanner.textContent = summaryMsg || 'Please check the highlighted fields below.';
    errorBanner.hidden = false;
    (firstFocus || errorBanner).focus({ preventScroll: false });
    (firstFocus || errorBanner).scrollIntoView({ behavior: 'smooth', block: 'center' });
  }

  function renderConfirmation(d, reference) {
    const summaryText = formatPlainSummary(d, reference);
    sent.className = 'sent is-success';
    sent.textContent = '';

    const head = document.createElement('div');
    head.className = 'sent-head';
    const h3 = document.createElement('h3');
    h3.textContent = 'Enquiry received';
    const refBadge = document.createElement('span');
    refBadge.className = 'sent-ref';
    refBadge.textContent = `Ref: ${reference}`;
    head.append(h3, refBadge);

    const lead = document.createElement('p');
    lead.textContent = `Thank you, ${d.name}. Your enquiry has been sent directly to our Petts Wood estimating team at info@hughanthony.co.uk. We respond within one working day—same day for urgent tender deadlines.`;

    const pre = document.createElement('pre');
    pre.className = 'sent-summary';
    pre.textContent = summaryText;

    const actions = document.createElement('div');
    actions.className = 'sent-actions';

    const copyBtn = document.createElement('button');
    copyBtn.type = 'button';
    copyBtn.className = 'sent-btn primary';
    copyBtn.textContent = 'Copy summary';
    copyBtn.addEventListener('click', async () => {
      if (await copyText(summaryText)) {
        copyBtn.textContent = 'Copied to clipboard';
        setTimeout(() => { copyBtn.textContent = 'Copy summary'; }, 2400);
      }
    });

    const resetBtn = document.createElement('button');
    resetBtn.type = 'button';
    resetBtn.className = 'sent-btn';
    resetBtn.textContent = 'Send another enquiry';
    resetBtn.addEventListener('click', () => {
      form.reset();
      selectedFiles = [];
      renderFileList();
      sent.hidden = true;
      submitBtn.disabled = false;
      setIntent(activeIntent);
      document.getElementById('f-name')?.focus();
    });

    const pdfLink = document.createElement('a');
    pdfLink.className = 'more';
    pdfLink.href = '../Hugh-Anthony-Capability-Statement.pdf';
    pdfLink.download = '';
    pdfLink.textContent = 'Capability Statement (PDF)';

    actions.append(copyBtn, resetBtn, pdfLink);
    sent.append(head, lead, pre, actions);
    sent.hidden = false;
    sent.focus();
    sent.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
  }

  function renderFallback(d, reason) {
    const summaryText = formatPlainSummary(d, '');
    const subjectTopic = d.intent === 'pqq'
      ? 'PQQ & Compliance Request'
      : d.services.length === 1
        ? d.services[0]
        : d.services.length > 1
          ? 'Multi-trade package'
          : d.intentLabel;
    const subject = `Project enquiry: ${subjectTopic}${d.location ? ` (${d.location})` : ''}`;
    const mailtoHref = `mailto:info@hughanthony.co.uk?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(summaryText.slice(0, 1800))}`;

    sent.className = 'sent is-fallback';
    sent.textContent = '';

    const head = document.createElement('div');
    head.className = 'sent-head';
    const h3 = document.createElement('h3');
    h3.textContent = 'Could not send automatically';
    head.append(h3);

    const lead = document.createElement('p');
    lead.textContent = `${reason || 'Our automated mail relay is temporarily unavailable.'} Nothing you typed has been lost—copy your prepared brief below or open it in your email client to send straight to info@hughanthony.co.uk${d.files.length ? ' (please re-attach your files when emailing directly)' : ''}.`;

    const pre = document.createElement('pre');
    pre.className = 'sent-summary';
    pre.textContent = summaryText;

    const actions = document.createElement('div');
    actions.className = 'sent-actions';

    const copyBtn = document.createElement('button');
    copyBtn.type = 'button';
    copyBtn.className = 'sent-btn primary';
    copyBtn.textContent = 'Copy prepared brief';
    copyBtn.addEventListener('click', async () => {
      if (await copyText(summaryText)) {
        copyBtn.textContent = 'Brief copied';
        setTimeout(() => { copyBtn.textContent = 'Copy prepared brief'; }, 2400);
      }
    });

    const mailLink = document.createElement('a');
    mailLink.className = 'sent-btn';
    mailLink.href = mailtoHref;
    mailLink.textContent = 'Open in email client';

    const retryBtn = document.createElement('button');
    retryBtn.type = 'button';
    retryBtn.className = 'sent-btn';
    retryBtn.textContent = 'Try sending again';
    retryBtn.addEventListener('click', () => {
      sent.hidden = true;
      submitBtn.disabled = false;
      submitBtn.textContent = INTENT_CONFIG[activeIntent].submitLabel;
    });

    actions.append(copyBtn, mailLink, retryBtn);
    sent.append(head, lead, pre, actions);
    sent.hidden = false;
    sent.focus();
    sent.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
  }

  form.addEventListener('submit', async e => {
    e.preventDefault();
    if (isSubmitting) return;
    sent.hidden = true;

    const d = collectEnquiry();
    const clientErrors = validateEnquiry(d);
    if (Object.keys(clientErrors).length) {
      showValidationErrors(clientErrors);
      return;
    }

    clearErrors();
    isSubmitting = true;
    submitBtn.disabled = true;
    submitBtn.textContent = 'Sending enquiry…';

    const fd = new FormData();
    fd.append('intent', d.intent);
    fd.append('name', d.name);
    fd.append('company', d.company);
    fd.append('email', d.email);
    fd.append('phone', d.phone);
    fd.append('role', d.role);
    fd.append('location', d.location);
    fd.append('return_date', d.returnDate);
    fd.append('visit_timing', d.visitTiming);
    fd.append('pqq_ref', d.pqqRef);
    fd.append('portal_url', d.portalUrl);
    fd.append('project_ref', d.projectRef);
    fd.append('message', d.message);
    fd.append('website', document.getElementById('f-website')?.value || '');
    d.services.forEach(v => fd.append('services', v));
    d.context.forEach(v => fd.append('context', v));
    d.pqqDocs.forEach(v => fd.append('pqq_docs', v));
    d.files.forEach(file => fd.append('attachments', file, file.name));

    const tsInput = form.querySelector('input[name="cf-turnstile-response"]');
    if (tsInput?.value) fd.append('cf-turnstile-response', tsInput.value);

    try {
      const res = await fetch('/api/enquiry', {
        method: 'POST',
        body: fd,
        headers: { Accept: 'application/json' },
      });
      const result = await res.json().catch(() => null);

      if (res.ok && result?.ok) {
        submitBtn.textContent = 'Enquiry sent';
        renderConfirmation(d, result.reference || 'HA-SUBMITTED');
      } else if (res.status === 400 && result?.errors) {
        submitBtn.disabled = false;
        submitBtn.textContent = INTENT_CONFIG[activeIntent].submitLabel;
        showValidationErrors(result.errors, result.error);
      } else {
        submitBtn.disabled = false;
        submitBtn.textContent = INTENT_CONFIG[activeIntent].submitLabel;
        renderFallback(d, result?.error);
      }
    } catch {
      submitBtn.disabled = false;
      submitBtn.textContent = INTENT_CONFIG[activeIntent].submitLabel;
      renderFallback(d, 'Could not reach the enquiry service.');
    } finally {
      isSubmitting = false;
    }
  });

  async function copyText(text) {
    try {
      if (navigator.clipboard && window.isSecureContext) {
        await navigator.clipboard.writeText(text);
        return true;
      }
    } catch {
      // Fallback below
    }
    try {
      const ta = document.createElement('textarea');
      ta.value = text;
      ta.style.position = 'fixed';
      ta.style.opacity = '0';
      document.body.append(ta);
      ta.select();
      const ok = document.execCommand('copy');
      ta.remove();
      return ok;
    } catch {
      return false;
    }
  }

  function formatBytes(bytes) {
    if (bytes < 1024) return `${bytes} B`;
    if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
    return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
  }

  applyUrlParams();
})();
