// The search and truck dialogs share a fixed body and a stable scroll position.
export function pinPage() {
  const root = document.documentElement;
  const { scrollX: left, scrollY: top, innerWidth } = window;
  const body = document.body;
  const width = body.getBoundingClientRect().width;
  const offsets = {
    '--finder-lock-x': `${-left}px`,
    '--finder-lock-y': `${-top}px`,
  };
  for (const [property, value] of Object.entries(offsets))
    root.style.setProperty(property, value);
  if (innerWidth > root.clientWidth) root.classList.add('finder-lock--gutter');
  root.classList.add('finder-lock');
  // Keep the content width in browsers without stable scrollbar gutters.
  const gutter = Math.max(0, body.getBoundingClientRect().width - width);
  root.style.setProperty('--finder-lock-gutter', `${gutter}px`);
  // Cancel an in-flight smooth scroll after the body has been pinned.
  window.scrollTo({ left: 0, top: 0, behavior: 'instant' });
  return () => {
    root.classList.remove('finder-lock', 'finder-lock--gutter');
    for (const property of [...Object.keys(offsets), '--finder-lock-gutter'])
      root.style.removeProperty(property);
    window.scrollTo({ left, top, behavior: 'instant' });
  };
}
