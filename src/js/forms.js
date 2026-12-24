import { copyFrom, locale } from './tool-ui.js';
import { dateLabel, describePlan, initPickups } from './pickups.js';
// Handles Contact + Careers form submissions via Web3Forms (no backend needed).
// Forms must have class "js-form" and a [data-form-status] element for feedback.
import { site } from './site.config.js';
import { t } from './i18n.js';

const ENDPOINT = 'https://api.web3forms.com/submit';

// Keep each submission attached to the right form during soft navigation.
// A slow response must never reset newer edits or allow an accidental retry.
const pending = new Set();
const isEnquiry = form => !!form.closest('#ponuda');
function sending(form, busy) {
  const button = form.querySelector('button[type="submit"]');
  const key = busy
    ? 'form.sending'
    : isEnquiry(form)
      ? 'form.submit'
      : 'form.send';
  button.disabled = busy;
  button.dataset.i18n = key;
  button.textContent = t(key);
}

function notice(form, key, success = false) {
  const status = form.querySelector('[data-form-status]');
  status.className = 'form__status';
  if (!key) {
    delete status.dataset.i18n;
    status.textContent = '';
    return;
  }
  status.classList.add(success ? 'is-success' : 'is-error');
  status.dataset.i18n = key;
  status.textContent = t(key);
}

function snapshot(form) {
  // The hidden shipment text can change language. Its dimensions are in the URL.
  const data = new FormData(form);
  data.delete('Teret');
  return JSON.stringify([location.search, ...data]);
}
async function handleSubmit(form) {
  const enquiry = isEnquiry(form);
  if (pending.has(enquiry)) return;
  if (!form.reportValidity()) return;
  if (navigator.onLine === false) {
    notice(form, enquiry ? 'net.nosend' : 'net.noSubmit');
    return;
  }
  if (!site.web3formsKey || site.web3formsKey === 'YOUR_WEB3FORMS_ACCESS_KEY') {
    notice(form, 'form.error');
    return;
  }
  const original = snapshot(form);
  const originalDraft = draft;
  const data = new FormData(form);
  if (enquiry) {
    const frequency = data.get('Ucestalost');
    if (frequency && frequency !== 'once')
      data.set('subject', 'Beli Drim · Upit za redovne ture');
    describePlan(data);
    if (source) data.set('Izvor', source);
  }
  data.append('access_key', site.web3formsKey);
  pending.add(enquiry);
  sending(form, true);
  notice(form);

  const abort = new AbortController();
  const timeout = setTimeout(() => abort.abort(), 18000);
  let error;
  try {
    const res = await fetch(ENDPOINT, {
      method: 'POST',
      headers: { Accept: 'application/json' },
      body: data,
      signal: abort.signal,
    });
    const json = await res.json();
    if (!res.ok || !json.success) error = 'form.error';
  } catch (reason) {
    error = reason.name === 'AbortError' ? 'contact.pending' : 'form.error';
  } finally {
    clearTimeout(timeout);
    pending.delete(enquiry);
  }
  const current = document.querySelector('#main form.js-form');
  if (!current || isEnquiry(current) !== enquiry) {
    if (!error && enquiry && draft === originalDraft) draft = null;
    return;
  }
  sending(current, false);
  if (error) {
    notice(current, error);
  } else if (snapshot(current) !== original) {
    notice(current, 'form.changed', true);
  } else {
    current.reset();
    notice(current, enquiry ? 'plan.sent' : 'form.success', true);
  }
}

// Keep a draft across the detour to the cargo calculator. Never put contact
// details in the address, persistent storage, analytics or a prefetch.
let draft = null;
// Only known public campaign tags are carried through this visit. Never send
// raw URLs, referring pages, search phrases or arbitrary query strings.
export function leadSource(search) {
  const tag = new URLSearchParams(search).get('utm_source');
  return [
    'google_maps',
    'linkedin',
    'facebook',
    'instagram',
    'prevoznici',
    'chatgpt.com',
    'perplexity.ai',
  ].includes(tag)
    ? tag
    : '';
}
const source =
  typeof location === 'undefined' ? '' : leadSource(location.search);

function restoreFields(root) {
  const fields = root.querySelectorAll('.form__control[name]');
  for (const field of fields) {
    if (draft?.[field.name] != null) field.value = draft[field.name];
  }
  root.addEventListener('input', () => {
    draft = { ...draft };
    for (const field of fields) draft[field.name] = field.value;
  });
  initPickups(root);
}

function restoreEnquiry(form) {
  restoreFields(form);
  const { Email, Telefon, Utovar, Istovar, Roba, Teret, Poruka } =
    form.elements;
  const messageLabel = form.querySelector('[for="k-message"]');
  const copy = form.querySelector('[data-copy-quote]');
  const summary = form.querySelector('[data-quote-text]');
  const clear = form.querySelector('[data-clear-quote]');
  const actions = form.querySelector('.draft-actions');
  const print = form.querySelector('[data-job-print]');
  const note = form.querySelector('#job-note');
  const sheet = form.closest('main').querySelector('.job-sheet');
  const sheetDate =
    sheet.querySelector('[data-job="Datum"]').previousElementSibling;
  const rows = sheet.querySelectorAll('[data-job]');
  function hideSheet() {
    sheet.hidden = true;
    for (const row of rows) row.textContent = '';
    window.removeEventListener('afterprint', hideSheet);
  }
  print.addEventListener('click', () => {
    const values = new FormData(form);
    for (const row of rows) {
      const key = row.dataset.job;
      const value = values.get(key)?.trim() || '';
      row.textContent =
        key === 'Datum' && value
          ? new Date(value).toLocaleDateString(locale(), {
              timeZone: 'UTC',
              dateStyle: 'long',
            })
          : value;
    }
    sheet.querySelector('[data-job-phone]').textContent = site.phoneDisplay;
    sheet.hidden = false;
    window.addEventListener('afterprint', hideSheet, { once: true });
    window.print();
  });
  const keys = {
    Utovar: 'form.origin',
    Istovar: 'form.destination',
    Ucestalost: 'plan.frequency',
    Dani: 'plan.days',
    Datum: 'form.date',
    'Predlog za prve 4 nedelje': 'plan.preview',
    Roba: 'plan.cargo',
    Teret: 'cargo.total',
    Firma: 'plan.company',
    Ime: 'form.name',
    Email: 'form.email',
    Telefon: 'form.phone',
    Poruka: 'form.message',
  };
  function refresh() {
    Email.required = !Telefon.value.trim();
    Telefon.required = !Email.value.trim();
    Poruka.required =
      Teret.disabled && ![Utovar, Istovar, Roba].every(el => el.value.trim());
    messageLabel.dataset.i18n = Poruka.required ? 'form.note' : 'form.details';
    messageLabel.textContent = t(messageLabel.dataset.i18n);
    keys.Datum = dateLabel(form.elements.Ucestalost.value);
    sheetDate.dataset.i18n = keys.Datum;
    sheetDate.textContent = t(keys.Datum);
    summary.hidden = true;
    summary.value = '';
    copy.textContent = t('contact.copyQuote');
    const data = new FormData(form);
    hideSheet();
    note.hidden = print.hidden = !Array.from(rows).some(row =>
      data.get(row.dataset.job)?.trim(),
    );
    actions.hidden = !Object.keys(keys).some(key => data.get(key)?.trim());
  }
  copy.addEventListener('click', () => {
    const data = describePlan(new FormData(form));
    const lines = [t('contact.quote')];
    for (const [name, key] of Object.entries(keys)) {
      const value = data.get(name)?.trim();
      if (value) lines.push(t(key) + ' · ' + value);
    }
    summary.value = lines.join('\n');
    copyFrom(copy, summary);
  });
  clear.addEventListener('click', () => {
    form.reset();
    notice(form);
    form.elements.Utovar.focus();
  });
  form.closest('main').addEventListener('languagechange', refresh);
  form.addEventListener('cargochanged', refresh);
  refresh();
  form.addEventListener('input', refresh);
  form.addEventListener('reset', () => {
    draft = null;
    queueMicrotask(refresh);
  });
}

function initPositions(position) {
  const roles = document.querySelectorAll('#main .position');
  function reflectChoice() {
    for (const role of roles) {
      if (role.dataset.i18n === position.selectedOptions[0]?.dataset.i18n)
        role.setAttribute('aria-current', 'true');
      else role.removeAttribute('aria-current');
    }
  }
  for (const role of roles) {
    role.addEventListener('click', event => {
      if (event.metaKey || event.ctrlKey || event.altKey || event.shiftKey)
        return;
      const option = Array.from(position.options).find(
        entry => entry.dataset.i18n === role.dataset.i18n,
      );
      if (!option) return;
      position.value = option.value;
      position.dispatchEvent(new Event('input', { bubbles: true }));
      reflectChoice();
    });
  }
  position.addEventListener('change', reflectChoice);
  position.form.addEventListener('reset', () => queueMicrotask(reflectChoice));
  reflectChoice();
}

export function initForms() {
  const position = document.querySelector('#main #c-position');
  if (position) initPositions(position);
  const planner = document.querySelector('#main [data-pickup-planner]');
  if (planner) {
    restoreFields(planner);
    planner.parentNode
      .querySelector('[data-plan-next]')
      .addEventListener('click', event => {
        if (!planner.querySelector('[name="Datum"]').reportValidity())
          event.preventDefault();
      });
  }
  document.querySelectorAll('#main form.js-form').forEach(form => {
    if (isEnquiry(form)) restoreEnquiry(form);
    if (pending.has(isEnquiry(form))) sending(form, true);
    form.addEventListener('input', () => notice(form));
    form.addEventListener('submit', event => {
      event.preventDefault();
      handleSubmit(form);
    });
  });
}
