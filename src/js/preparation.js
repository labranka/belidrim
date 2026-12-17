import { t } from './i18n.js';

// No identities or contact details. Keep checklist progress across trips to
// the calculator and label editor until this tab is reloaded or reset.
const done = new Set();
let international = false;

export function initPreparation(main) {
  const block = main.querySelector('#priprema');
  if (!block) return;
  const border = block.querySelector('[data-border]');
  const tasks = Array.from(block.querySelectorAll('[data-task]'));
  const progress = block.querySelector('progress');
  const meter = block.querySelector('.prep-meter');
  const status = block.querySelector('[data-progress]');
  function render() {
    border.checked = international;
    let count = 0,
      total = 0;
    for (const input of tasks) {
      const label = input.parentElement;
      label.hidden = label.hasAttribute('data-international') && !international;
      input.checked = done.has(input.dataset.task);
      if (label.hidden) continue;
      total++;
      if (input.checked) count++;
    }
    progress.max = total;
    progress.value = count;
    status.textContent =
      count === total
        ? t('prep.done')
        : t('prep.checked') + ' ' + count + ' / ' + total;
  }
  meter.hidden = false;
  border.addEventListener('change', () => {
    international = border.checked;
    render();
  });
  for (const input of tasks)
    input.addEventListener('change', () => {
      if (input.checked) done.add(input.dataset.task);
      else done.delete(input.dataset.task);
      render();
    });
  block.querySelector('[data-prep-reset]').addEventListener('click', () => {
    done.clear();
    render();
  });
  main.addEventListener('languagechange', render);
  render();
}
