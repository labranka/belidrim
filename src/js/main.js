import { renderLayout } from './layout.js';
import {
  prepareLanguage,
  applyTranslations,
  getLang,
  initLanguageToggle,
} from './i18n.js';
import { initSlider } from './controller.js';
import { initFinder } from './finder.js';
import { pinPage } from './page-lock.js';
import { initForms } from './forms.js';
import { initContact } from './contact.js';
import { initReveal } from './reveal.js';
import { initNavigation } from './navigation.js';
import { initPreparation } from './preparation.js';
import { initLoads } from './load-tools.js';
import { initCalculators } from './calculators.js';

// Module scripts run after parsing. Keep the shared header and footer alive
// while replacing only the contents of the current route.
function initPage(root = document) {
  initContact();
  applyTranslations(getLang(), root);
  initSlider();
  initForms();
  const main = document.querySelector('#main');
  initLoads(main);
  initCalculators(main);
  initPreparation(main);
}

async function start() {
  renderLayout();
  // The language links and normal navigation work without a dictionary.
  if (!(await prepareLanguage())) return;
  initLanguageToggle();
  initFinder();
  initPage();
  initReveal();
  initNavigation(initPage);

  // The footer survives route changes. Fetch its artwork once, near the viewport.
  const scene = document.querySelector('[data-freight-run]');
  function loadDelivery() {
    import('./delivery.js')
      .then(({ initDelivery }) => initDelivery(scene, pinPage))
      .catch(() => {
        scene.hidden = true;
      });
  }
  if (scene) {
    if ('IntersectionObserver' in window) {
      const nearFooter = new IntersectionObserver(
        ([entry]) => {
          if (!entry.isIntersecting) return;
          nearFooter.disconnect();
          loadDelivery();
        },
        { rootMargin: '500px 0px' },
      );
      nearFooter.observe(scene);
    } else loadDelivery();
  }
}
start();
