import { t } from './i18n.js';
import { locale } from './tool-ui.js';

export const frequencies = [
  'once',
  'weekly',
  'several',
  'daily',
  'monthly',
  'flexible',
];

// Work with calendar days, never local midnight. A DST change must not move a
// pickup to the previous day. Day indices run Monday (0) through Sunday (6).
export function pickupDates(start, frequency, days = []) {
  if (!['weekly', 'several', 'daily'].includes(frequency)) return [];
  if (!/^\d{4}-\d{2}-\d{2}$/.test(start)) return [];
  const date = new Date(start + 'T00:00:00Z');
  if (!Number.isFinite(date.getTime()) || !date.toISOString().startsWith(start))
    return [];
  const dates = [];
  for (let offset = 0; offset < 28 && date.getUTCFullYear() <= 9999; offset++) {
    const day = (date.getUTCDay() + 6) % 7;
    if (
      frequency === 'daily' ||
      (frequency === 'weekly' && offset % 7 === 0) ||
      (frequency === 'several' && days.includes(day))
    )
      dates.push(date.toISOString().slice(0, 10));
    date.setUTCDate(date.getUTCDate() + 1);
  }
  return dates;
}

export function dateLabel(frequency) {
  if (frequency === 'several') return 'plan.start';
  if (!frequency || frequency === 'once') return 'form.date';
  return 'plan.first';
}

function weekdays(width) {
  const format = new Intl.DateTimeFormat(locale(), {
    weekday: width,
    timeZone: 'UTC',
  });
  return Array.from({ length: 7 }, (_, index) =>
    format.format(Date.UTC(2024, 0, index + 1)),
  );
}

function selectedDays(value) {
  return value ? value.split(',').map(Number) : [];
}

// The draft and input values stay stable across language changes. Only the
// copy for the user and the payload sent to the dispatcher need translated text.
export function describePlan(data) {
  const frequency = data.get('Ucestalost');
  const days = selectedDays(data.get('Dani'));
  if (frequency === 'several' && days.length) {
    const names = weekdays('long');
    data.set('Dani', days.map(day => names[day]).join(', '));
  } else data.delete('Dani');
  if (frequencies.includes(frequency))
    data.set('Ucestalost', t('plan.' + frequency));
  else data.delete('Ucestalost');
  const dates = pickupDates(data.get('Datum'), frequency, days);
  if (dates.length) data.set('Predlog za prve 4 nedelje', dates.join(', '));
  return data;
}

export function initPickups(root) {
  const frequency = root.querySelector('[name="Ucestalost"]');
  const start = root.querySelector('[name="Datum"]');
  const field = root.querySelector('[name="Dani"]');
  const choices = root.querySelector('[data-weekdays]');
  const label = root.querySelector('[data-date-label]');
  const preview = root.querySelector('[data-schedule]');
  const title = preview.querySelector('strong');
  const list = preview.querySelector('div');
  const today = new Date();
  start.min = new Date(today.getTime() - today.getTimezoneOffset() * 60000)
    .toISOString()
    .slice(0, 10);

  const buttons = Array.from({ length: 7 }, (_, i) => {
    const button = document.createElement('button');
    button.type = 'button';
    button.addEventListener('click', () => {
      const days = new Set(selectedDays(field.value));
      if (days.has(i)) days.delete(i);
      else days.add(i);
      field.value = [...days].sort().join(',');
      field.dispatchEvent(new Event('input', { bubbles: true }));
    });
    choices.append(button);
    return button;
  });

  function render() {
    const mode = frequency.value;
    const days = selectedDays(field.value);
    label.dataset.i18n = dateLabel(mode);
    label.textContent = t(label.dataset.i18n);
    choices.hidden = field.disabled = mode !== 'several';
    buttons.forEach((button, index) =>
      button.setAttribute('aria-pressed', days.includes(index)),
    );
    preview.hidden = !['weekly', 'several', 'daily'].includes(mode);
    list.replaceChildren();
    if (preview.hidden) return;
    const dates = start.validity.valid
      ? pickupDates(start.value, mode, days)
      : [];
    title.textContent = t(
      dates.length
        ? 'plan.preview'
        : mode === 'several' && !days.length
          ? 'plan.pick'
          : 'plan.dateHint',
    );
    const format = new Intl.DateTimeFormat(locale(), {
      day: 'numeric',
      month: 'short',
      timeZone: 'UTC',
    });
    for (const date of dates) {
      const item = document.createElement('time');
      item.dateTime = date;
      item.textContent = format.format(new Date(date + 'T00:00:00Z'));
      list.append(item);
    }
  }
  function translate() {
    const names = weekdays('long');
    const abbreviated = weekdays('short');
    buttons.forEach((button, index) => {
      button.textContent = abbreviated[index].replace('.', '');
      button.setAttribute('aria-label', names[index]);
    });
    render();
  }
  root.closest('main').addEventListener('languagechange', translate);
  for (const control of [start, frequency, field])
    control.addEventListener('input', render);
  root.closest('form')?.addEventListener('reset', () => {
    // Hidden inputs, unlike visible controls, keep their current value on reset.
    field.value = '';
    queueMicrotask(render);
  });
  translate();
}
