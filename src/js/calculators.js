import { t } from './i18n.js';

let cleanup, transfer, releaseOffline;

// Cargo and quotes share state with the homepage. All other calculators
// download their behaviour only when the corresponding page is opened.
const features = {
  fx: () => import('./currency.js'),
  labels: () => import('./labels.js'),
  trip: () => import('./trip-tool.js'),
};

export function initCalculators(main) {
  releaseOffline?.();
  releaseOffline = undefined;
  const kit = main.querySelector('.offline-kit');
  if (kit)
    import('./offline.js')
      .then(({ initOffline }) => {
        if (main === document.querySelector('#main'))
          releaseOffline = initOffline(kit);
      })
      .catch(() => {
        kit.hidden = true;
      });
  cleanup?.();
  cleanup = undefined;
  const preset = transfer;
  transfer = undefined;
  const tool = main.querySelector('.tool-body');
  if (!tool || !Object.prototype.hasOwnProperty.call(features, tool.id)) return;
  tool.inert = true;
  tool.setAttribute('aria-busy', 'true');
  features[tool.id]()
    .then(feature => {
      if (main !== document.querySelector('#main')) return;
      if (feature.initCurrency)
        cleanup = feature.initCurrency(main, tool, preset);
      if (feature.initLabels) cleanup = feature.initLabels(main, tool);
      if (feature.initTrip)
        feature.initTrip(main, tool, amount => (transfer = amount));
      tool.inert = false;
      tool.removeAttribute('aria-busy');
    })
    .catch(() => {
      if (main !== document.querySelector('#main')) return;
      const hint = document.createElement('a');
      hint.href = location.href;
      hint.className = 'link-arrow';
      hint.dataset.noSwap = '';
      hint.dataset.i18n = 'tools.retry';
      hint.textContent = t('tools.retry');
      tool.replaceWith(hint);
    });
}
