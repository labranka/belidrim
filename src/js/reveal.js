// Reveal below-the-fold content just once per page. Never hide elements
// already on screen or the anchor targeted by navigation.
// Block-level elements that fade in as a single unit.
const BLOCK_SELECTORS = [
  '.hero__content',
  '.page-hero',
  '.section__head',
  '.about-preview__img',
  '.about-preview__text',
  '.about__img',
  '.about__text',
  '.contact-info',
  '.form-card',
  '.map',
  '.slider',
  '.cta-band__inner',
];

// Grids/lists whose direct children reveal one after another (staggered).
const GROUP_SELECTORS = [
  '.stats',
  '.services__grid',
  '.values__grid',
  '.positions',
];

let observer;

export function initReveal() {
  observer?.disconnect();
  if (
    !window.IntersectionObserver ||
    window.matchMedia('(prefers-reduced-motion: reduce)').matches
  )
    return;

  observer = new IntersectionObserver(
    entries => {
      for (const entry of entries) {
        if (!entry.isIntersecting) continue;
        entry.target.classList.add('is-revealed');
        observer.unobserve(entry.target);
      }
    },
    { rootMargin: '0px 0px 60px' },
  );
  const main = document.querySelector('#main');
  function observe(el, i = 0) {
    if (
      el.getBoundingClientRect().top < window.innerHeight ||
      el.closest(':target')
    )
      return;
    el.style.setProperty('--reveal-i', i);
    el.setAttribute('data-reveal', '');
    observer.observe(el);
  }
  main.querySelectorAll(BLOCK_SELECTORS.join(',')).forEach(el => observe(el));
  main.querySelectorAll(GROUP_SELECTORS.join(',')).forEach(group => {
    Array.from(group.children).forEach(observe);
  });
  document.documentElement.classList.add('reveal-ready');
}
