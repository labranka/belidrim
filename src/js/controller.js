import { t } from './i18n.js';

// Keep Back/Forward state for the gallery in the same tab, using the existing
// navigation entry ID. A new menu visit still opens at the first picture.
const visits = new Map();

// Image slider used on the Gallery page. Exposed as initSlider() and only
// started when a .slider element is present on the page.
class Slider {
  constructor(root) {
    this.root = root;
    this.viewport = root.querySelector('.slider__viewport') || root;
    this.slides = root.querySelectorAll('.slide');
    this.btnLeft = root.querySelector('.slider__btn--left');
    this.btnRight = root.querySelector('.slider__btn--right');
    this.dotContainer = root.querySelector('.dots');

    this.entry = history.state?.id ?? 0;
    const visit = visits.get(this.entry);
    this.maxSlide = this.slides.length;
    this.curSlide = visit?.slide < this.maxSlide ? visit.slide : 0;
    this.paused = visit?.paused ?? false;
    if (this.curSlide) {
      const current = this.slides[this.curSlide].querySelector('img');
      this.slides[0].querySelector('img').removeAttribute('fetchpriority');
      current.loading = 'eager';
      current.setAttribute('fetchpriority', 'high');
    }

    this.createDots();
    this.createLiveRegion();
    this.init();
    this.addEventListeners();
    this.addSwipe();
    const translate = () => {
      this.dotContainer?.querySelectorAll('button').forEach((dot, i) => {
        dot.setAttribute('aria-label', t('gallery.photo') + ' ' + (i + 1));
      });
      this.goToSlide(this.curSlide);
    };
    this.bindAutoplay();
    translate();
    this.root.closest('main').addEventListener('languagechange', translate);
  }

  createDots() {
    if (!this.dotContainer) return;
    this.slides.forEach((_, i) => {
      this.dotContainer.insertAdjacentHTML(
        'beforeend',
        `<button class="dots__dot" type="button" data-slide="${i}" aria-label="${t('gallery.photo')} ${i + 1}"></button>`,
      );
    });
  }

  // A visually-hidden live region announces the current slide to screen readers.
  createLiveRegion() {
    this.live = document.createElement('div');
    this.live.className = 'sr-only';
    this.live.setAttribute('role', 'status');
    this.live.setAttribute('aria-live', 'polite');
    this.root.appendChild(this.live);
  }

  goToSlide(slide, silent) {
    this.slides.forEach((s, i) => {
      s.style.transform = `translateX(${100 * (i - slide)}%)`;
      // Hide off-screen slides from assistive tech so only the current one reads.
      s.setAttribute('aria-hidden', i === slide ? 'false' : 'true');
    });
    // Announce only on user navigation, not on every autoplay tick.
    if (this.live && !silent)
      this.live.textContent = `${t('gallery.photo')} ${slide + 1} / ${this.maxSlide}`;
  }

  activateDot(slide) {
    if (!this.dotContainer) return;
    this.dotContainer.querySelectorAll('.dots__dot').forEach(dot => {
      const isActive = dot.dataset.slide === String(slide);
      dot.classList.toggle('dots__dot--active', isActive);
      if (isActive) dot.setAttribute('aria-current', 'true');
      else dot.removeAttribute('aria-current');
    });
  }

  nextSlide(silent) {
    this.curSlide = this.curSlide === this.maxSlide - 1 ? 0 : this.curSlide + 1;
    this.goToSlide(this.curSlide, silent);
    this.activateDot(this.curSlide);
  }

  prevSlide(silent) {
    this.curSlide = this.curSlide === 0 ? this.maxSlide - 1 : this.curSlide - 1;
    this.goToSlide(this.curSlide, silent);
    this.activateDot(this.curSlide);
  }

  init() {
    this.goToSlide(this.curSlide);
    this.activateDot(this.curSlide);
  }

  addEventListeners() {
    this.btnRight?.addEventListener('click', () => {
      this.nextSlide();
    });
    this.btnLeft?.addEventListener('click', () => {
      this.prevSlide();
    });

    // Scope arrow keys to the slider (it is focusable via tabindex="0") so they
    // don't hijack page scrolling or form-field caret movement elsewhere.
    this.root.addEventListener('keydown', e => {
      if (e.key === 'ArrowLeft') {
        e.preventDefault();
        this.prevSlide();
      } else if (e.key === 'ArrowRight') {
        e.preventDefault();
        this.nextSlide();
      }
    });

    this.dotContainer?.addEventListener('click', e => {
      const dot = e.target.closest('.dots__dot');
      if (!dot) return;
      const slide = Number(dot.dataset.slide);
      this.curSlide = slide;
      this.goToSlide(slide);
      this.activateDot(slide);
    });
  }

  // Pause for interaction, motion preferences and background tabs.
  bindAutoplay() {
    const control = this.root.querySelector('.slider__toggle');
    const motion = window.matchMedia('(prefers-reduced-motion: reduce)');
    let enabled = !motion.matches && !this.paused;
    const sync = () => {
      clearInterval(this.timer);
      const key = enabled ? 'gallery.pause' : 'gallery.play';
      control.dataset.i18nAria = key;
      control.setAttribute('aria-label', t(key));
      control
        .querySelector('path')
        .setAttribute('d', enabled ? 'M8 5v14M16 5v14' : 'M7 4v16l13-8Z');
      if (enabled && !document.hidden)
        this.timer = setInterval(() => this.nextSlide(true), 4500);
    };
    const pause = e => {
      if (!control.contains(e.target)) {
        enabled = false;
        sync();
      }
    };
    this.root.addEventListener('focusin', pause);
    this.root.addEventListener('pointerdown', pause);
    control.addEventListener('click', () => {
      enabled = !enabled;
      sync();
    });
    const onMotionChange = () => {
      enabled = false;
      sync();
    };
    control.hidden = false;
    document.addEventListener('visibilitychange', sync);
    motion.addEventListener?.('change', onMotionChange);
    this.destroy = () => {
      visits.set(this.entry, { slide: this.curSlide, paused: !enabled });
      if (visits.size > 12) visits.delete(visits.keys().next().value);
      clearInterval(this.timer);
      document.removeEventListener('visibilitychange', sync);
      motion.removeEventListener?.('change', onMotionChange);
    };
    sync();
  }

  // Touch / mouse / pen swipe via Pointer Events. A horizontal drag past the
  // threshold changes slide; vertical gestures fall through to page scroll.
  addSwipe() {
    const THRESHOLD = 50; // px the pointer must travel to count as a swipe
    let startX = 0;
    let startY = 0;
    let dragging = false;

    this.viewport.addEventListener('pointerdown', e => {
      // Let the arrows and dots handle their own clicks.
      if (e.target.closest('.slider__btn') || e.target.closest('.dots')) return;
      dragging = true;
      startX = e.clientX;
      startY = e.clientY;
      // Keep receiving move/up even if the pointer leaves the viewport.
      if (this.viewport.setPointerCapture) {
        this.viewport.setPointerCapture(e.pointerId);
      }
    });

    this.viewport.addEventListener('pointerup', e => {
      if (!dragging) return;
      dragging = false;
      const dx = e.clientX - startX;
      const dy = e.clientY - startY;
      // Only act on a mostly-horizontal drag so vertical scrolling still works.
      if (Math.abs(dx) > THRESHOLD && Math.abs(dx) > Math.abs(dy)) {
        if (dx < 0) this.nextSlide();
        else this.prevSlide();
      }
    });

    this.viewport.addEventListener('pointercancel', () => (dragging = false));
  }
}

let active;
export function initSlider() {
  active?.destroy();
  const root = document.querySelector('.slider');
  active = root?.querySelector('.slide') ? new Slider(root) : null;
}
