import { t } from './i18n.js';
import { copyFrom } from './tool-ui.js';
import { site, mapEmbedSrc } from './site.config.js';

let releaseMap;
export function initContact() {
  releaseMap?.();
  releaseMap = undefined;
  const infoEl = document.querySelector('#contact-info');
  if (!infoEl) return; // not the contact page

  const button = document.querySelector('[data-copy-company]');
  if (button) {
    const text = document.querySelector('[data-company-text]');
    button.hidden = false;
    button.addEventListener('click', () => {
      text.value = [
        site.companyLegal,
        t('company.address'),
        t('company.tax') + ' ' + site.pib,
        t('company.id') + ' ' + site.mb,
        site.phoneDisplay,
        site.email,
        site.siteUrl,
      ].join('\n');
      copyFrom(button, text);
    });
  }

  const mapFrame = document.querySelector('#contact-map');
  if (!mapFrame) return;
  const panel = mapFrame.closest('details');
  const directions = document.querySelector('[data-open-map]');
  const address = document.querySelector('[data-address-text]');
  const copy = document.querySelector('[data-copy-address]');
  copy?.addEventListener('click', () => {
    address.value = infoEl.querySelector(
      '[data-i18n="company.address"]',
    ).textContent;
    copyFrom(copy, address);
  });
  const syncMap = () => {
    const offline = navigator.onLine === false;
    panel.hidden = offline;
    if (directions) directions.hidden = offline;
    if (copy) copy.hidden = !offline;
    if (address) address.hidden = true;
    if (offline) {
      panel.open = false;
      mapFrame.removeAttribute('src');
    } else if (panel.open && !mapFrame.hasAttribute('src')) {
      mapFrame.src = mapEmbedSrc;
    }
  };
  panel.addEventListener('toggle', syncMap);
  window.addEventListener('online', syncMap);
  window.addEventListener('offline', syncMap);
  releaseMap = () => {
    panel.removeEventListener('toggle', syncMap);
    window.removeEventListener('online', syncMap);
    window.removeEventListener('offline', syncMap);
  };
  syncMap();
}
