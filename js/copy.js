// Copy-to-clipboard.

export async function copyText(text) {
  try {
    if (navigator.clipboard && window.isSecureContext) {
      await navigator.clipboard.writeText(text);
      return true;
    }
  } catch {
    // Fall through to the old way.
  }
  const box = document.createElement('textarea');
  box.value = text;
  box.setAttribute('readonly', '');
  box.style.cssText = 'position:fixed;top:0;left:0;opacity:0';
  document.body.append(box);
  box.select();
  let ok = false;
  try {
    ok = document.execCommand('copy');
  } catch {
    ok = false;
  }
  box.remove();
  return ok;
}

// Wire a button so it copies getText() and briefly says what happened.
export function attachCopy(button, getText, announce) {
  let timer = 0;
  const originalTitle = button.getAttribute('title') || 'Copy code';
  const checkSvg = `<svg viewBox="0 0 20 20" width="16" height="16" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><polyline points="16 5 8 14 4 10"/></svg>`;
  const copySvg = button.innerHTML;

  button.addEventListener('click', async () => {
    const text = getText();
    if (!text) return;
    const ok = await copyText(text);
    if (ok) {
      button.classList.add('copied');
      button.setAttribute('title', 'Copied!');
      if (button.classList.contains('copy-icon-btn')) {
        button.innerHTML = checkSvg;
      } else {
        button.textContent = 'Copied';
      }
      announce('Code copied to clipboard');
    } else {
      announce('Could not copy. Select the code and copy it by hand.');
    }
    clearTimeout(timer);
    timer = setTimeout(() => {
      button.classList.remove('copied');
      button.setAttribute('title', originalTitle);
      if (button.classList.contains('copy-icon-btn')) {
        button.innerHTML = copySvg;
      } else {
        button.textContent = 'Copy';
      }
    }, 1800);
  });
}
