// Opens and closes the sort-and-filter panel.
// It is a dropdown on wide screens and a bottom sheet on phones (css decides which).

const FOCUSABLE = 'button, [href], input, select, [tabindex]:not([tabindex="-1"])';

export function createPanel({ button, panel, backdrop }) {
  let open = false;

  function setOpen(next) {
    if (next === open) return;
    open = next;
    panel.hidden = !open;
    backdrop.hidden = !open;
    button.setAttribute('aria-expanded', String(open));
    document.documentElement.classList.toggle('panel-open', open);
    if (open) panel.focus({ preventScroll: true });
    else button.focus({ preventScroll: true });
  }

  button.addEventListener('click', () => setOpen(!open));
  backdrop.addEventListener('click', () => setOpen(false));
  panel.addEventListener('click', (e) => {
    if (e.target instanceof Element && e.target.closest('[data-close]')) setOpen(false);
  });

  document.addEventListener('keydown', (e) => {
    if (!open) return;
    if (e.key === 'Escape') {
      e.preventDefault();
      setOpen(false);
    } else if (e.key === 'Tab') {
      // Keep Tab inside the panel while it is open.
      const items = [...panel.querySelectorAll(FOCUSABLE)].filter((el) => !el.disabled && !el.closest('[hidden]'));
      if (items.length === 0) return;
      const first = items[0];
      const last = items[items.length - 1];
      if (e.shiftKey && (document.activeElement === first || document.activeElement === panel)) {
        e.preventDefault();
        last.focus();
      } else if (!e.shiftKey && document.activeElement === last) {
        e.preventDefault();
        first.focus();
      }
    }
  });

  return { close: () => setOpen(false), isOpen: () => open };
}
