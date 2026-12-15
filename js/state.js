// The app's state: search, filters, theme, chosen language, current problem.
// Only `lang` and `theme` are remembered between visits.

const KEY = 'codepantry:v1';

function readSaved() {
  try {
    return JSON.parse(localStorage.getItem(KEY)) || {};
  } catch {
    return {};
  }
}

function save() {
  try {
    localStorage.setItem(KEY, JSON.stringify({ lang: state.lang, theme: state.theme }));
  } catch {
    // Private mode or storage blocked: the site still works, it just forgets.
  }
}

const saved = readSaved();

export const state = {
  query: '',
  category: 'all',
  difficulty: 'all',
  langFilter: 'all', // narrows the list
  sort: 'default', // 'default' (best match, or A to Z), 'easiest' or 'hardest'
  lang: saved.lang || null, // which language opens first on a problem page
  theme: saved.theme || null, // null = follow the system
  route: null, // name of the open problem, or null for the list
};

const listeners = new Set();

export function subscribe(fn) {
  listeners.add(fn);
  return () => listeners.delete(fn);
}

// Listeners receive only the keys that actually changed.
export function setState(patch) {
  const changed = {};
  for (const [k, v] of Object.entries(patch)) {
    if (state[k] !== v) changed[k] = v;
  }
  if (Object.keys(changed).length === 0) return;
  Object.assign(state, changed);
  if ('lang' in changed || 'theme' in changed) save();
  listeners.forEach((fn) => fn(changed));
}
