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
  const idle = button.textContent;
  let timer = 0;
  button.addEventListener('click', async () => {
    const ok = await copyText(getText());
    button.textContent = ok ? 'Copied' : 'Copy failed';
    announce(ok ? 'Code copied to clipboard' : 'Could not copy. Select the code and copy it by hand.');
    clearTimeout(timer);
    timer = setTimeout(() => (button.textContent = idle), 1800);
  });
}
