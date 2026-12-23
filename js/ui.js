// Everything that draws on the page. Data goes in, DOM comes out.
// Text is always set as text (never as HTML), except highlighted code,
// which highlight.js escapes itself.

import { CONFIG, solutionFileName } from './config.js';
import { loadSolution } from './data.js';
import { attachCopy } from './copy.js';

const LEVELS = { beginner: 1, intermediate: 2, advanced: 3 };
const LEVEL_LABELS = { beginner: 'Beginner', intermediate: 'Intermediate', advanced: 'Advanced' };

// Tiny element builder: h('a', { href: '#x', onClick: fn }, 'text', child)
export function h(tag, props = {}, ...children) {
  const el = document.createElement(tag);
  for (const [key, value] of Object.entries(props)) {
    if (value == null || value === false) continue;
    if (key === 'class') el.className = value;
    else if (key.startsWith('on')) el.addEventListener(key.slice(2).toLowerCase(), value);
    else el.setAttribute(key, value === true ? '' : value);
  }
  for (const child of children.flat()) {
    if (child != null && child !== false) el.append(child);
  }
  return el;
}

export function announce(message) {
  const box = document.getElementById('status');
  if (!box) return;
  box.textContent = '';
  requestAnimationFrame(() => (box.textContent = message));
}

function levelBadge(difficulty) {
  const filled = LEVELS[difficulty] || 1;
  const dots = [1, 2, 3].map((i) =>
    h('span', { class: 'dot' + (i <= filled ? ' on' : ''), 'aria-hidden': 'true' }));
  return h('span', { class: 'level', 'data-level': difficulty }, h('span', { class: 'dots' }, dots), LEVEL_LABELS[difficulty] || difficulty);
}

/* ---------- Sort and filter panel ---------- */

function chipGroup(label, options, onPick) {
  const buttons = new Map();
  const counts = new Map();
  const el = h('div', { class: 'chips', role: 'group', 'aria-label': label });
  for (const [value, text] of options) {
    const n = h('span', { class: 'n', hidden: true });
    const button = h('button', { type: 'button', class: 'chip', onClick: () => onPick(value) }, text, n);
    buttons.set(value, button);
    counts.set(value, n);
    el.append(button);
  }
  return {
    el,
    set(current) {
      for (const [value, button] of buttons) button.setAttribute('aria-pressed', String(value === current));
    },
    // countOf(value) returns a number, or null to hide the count.
    setCounts(countOf, showNumbers = false) {
      for (const [value, n] of counts) {
        const c = countOf(value);
        n.hidden = !showNumbers || c == null;
        n.textContent = (showNumbers && c != null) ? String(c) : '';
        buttons.get(value).classList.toggle('empty', c === 0);
      }
    },
  };
}

export function createFilters(root, catalog, actions) {
  // Only categories that have at least one problem. Empty ones would look unfinished.
  const used = new Set(catalog.problems.map((p) => p.category));
  const groups = {
    category: chipGroup('Category',
      [['all', 'All'], ...catalog.categories.filter((c) => used.has(c.id)).map((c) => [c.id, c.label])],
      actions.setCategory),
    language: chipGroup('Language',
      [['all', 'Any'], ...Object.entries(catalog.languages).map(([key, v]) => [key, v.label])],
      actions.setLangFilter),
    level: chipGroup('Level',
      [['all', 'Any'], ...Object.keys(LEVELS).map((k) => [k, LEVEL_LABELS[k]])],
      actions.setDifficulty),
    sort: chipGroup('Sort by',
      [['default', 'Default'], ['easiest', 'Easiest first'], ['hardest', 'Hardest first']],
      actions.setSort),
  };
  const titles = { category: 'Category', language: 'Language', level: 'Level', sort: 'Sort by' };
  for (const [key, group] of Object.entries(groups)) {
    root.append(h('div', { class: 'fgroup' }, h('h3', {}, titles[key]), group.el));
  }

  return {
    update(state) {
      groups.category.set(state.category);
      groups.language.set(state.langFilter);
      groups.level.set(state.difficulty);
      groups.sort.set(state.sort);
    },
  };
}

// "3 problems" above the list, plus a way to clear everything.
export function createSummary(root, actions) {
  const count = h('p', { class: 'count', 'aria-live': 'polite' });
  const clear = h('button', { type: 'button', class: 'link', onClick: actions.clearFilters }, 'Clear filters');
  root.append(count, clear);
  return {
    update(state, shown) {
      count.textContent = `${shown} problem${shown === 1 ? '' : 's'}`;
      clear.hidden = !(state.query || state.category !== 'all' || state.difficulty !== 'all'
        || state.langFilter !== 'all' || state.sort !== 'default');
    },
  };
}

/* ---------- The list ---------- */

function card(problem, catalog) {
  const langs = problem.languages.map((l) => h('span', { class: 'lang' }, catalog.languages[l].label));
  const langsEl = h('span', {
    class: 'langs',
    onScroll: (e) => {
      const el = e.target;
      const wrap = el.closest('.langs-wrap');
      if (wrap) {
        const canScroll = el.scrollWidth > el.clientWidth + 1;
        const atEnd = el.scrollLeft >= el.scrollWidth - el.clientWidth - 1;
        wrap.classList.toggle('can-scroll', canScroll && !atEnd);
      }
    }
  }, langs);
  const langsWrap = h('div', { class: 'langs-wrap' }, langsEl);

  return h('li', {},
    h('a', { class: 'card', href: '#' + problem.name },
      h('h2', { class: 'card-title' }, problem.title),
      h('div', { class: 'desc-wrap' },
        h('p', { class: 'card-desc' }, problem.description),
        h('span', { class: 'show-more' }, 'show more')
      ),
      h('div', { class: 'card-meta' }, levelBadge(problem.difficulty), langsWrap)));
}

export function createList(root, catalog, actions) {
  const ul = h('ul', { class: 'cards' });
  const empty = h('div', { class: 'empty', hidden: true },
    h('p', {}, 'No problems match. Try fewer words or clear the filters.'),
    h('button', { type: 'button', class: 'btn', onClick: actions.clearFilters }, 'Clear filters'));
  const more = h('button', { type: 'button', class: 'btn more', hidden: true });
  root.append(ul, empty, more);

  let items = [];
  let shown = 0;

  function checkCardLayouts() {
    for (const li of ul.children) {
      const desc = li.querySelector('.card-desc');
      const wrap = li.querySelector('.desc-wrap');
      if (desc && wrap) {
        const isTruncated = desc.scrollHeight > desc.clientHeight + 2;
        wrap.classList.toggle('has-more', isTruncated);
      }

      const langs = li.querySelector('.langs');
      const langsWrap = li.querySelector('.langs-wrap');
      if (langs && langsWrap) {
        const canScroll = langs.scrollWidth > langs.clientWidth + 1;
        const atEnd = langs.scrollLeft >= langs.scrollWidth - langs.clientWidth - 1;
        langsWrap.classList.toggle('can-scroll', canScroll && !atEnd);
      }
    }
  }

  window.addEventListener('resize', checkCardLayouts);

  // Long lists render in chunks so the page stays quick.
  function addChunk() {
    const next = items.slice(shown, shown + CONFIG.pageSize);
    const fragment = document.createDocumentFragment();
    for (const p of next) fragment.append(card(p, catalog));
    ul.append(fragment);
    const firstNew = ul.children[shown];
    shown += next.length;
    more.hidden = shown >= items.length;
    more.textContent = `Show more (${items.length - shown} left)`;
    requestAnimationFrame(checkCardLayouts);
    return firstNew;
  }

  more.addEventListener('click', () => {
    const firstNew = addChunk();
    if (firstNew) firstNew.querySelector('a').focus();
  });

  return {
    update(list) {
      items = list;
      shown = 0;
      ul.replaceChildren();
      empty.hidden = list.length > 0;
      addChunk();
    },
  };
}

/* ---------- One problem ---------- */

function pickLanguage(problem, state) {
  for (const l of [state.lang, CONFIG.defaultLanguage]) {
    if (l && problem.languages.includes(l)) return l;
  }
  return problem.languages[0];
}

function paintCode(codeEl, source, lang) {
  codeEl.className = `hljs language-${lang}`;
  const hl = window.hljs;
  if (hl && hl.getLanguage(lang)) {
    // Highlight only the code on screen, never the whole page.
    codeEl.innerHTML = hl.highlight(source, { language: lang, ignoreIllegals: true }).value;
  } else {
    codeEl.textContent = source;
  }
}

// Returns the page heading so the caller can move focus to it.
export function renderDetail(root, catalog, name, state, actions) {
  root.replaceChildren();
  const problem = catalog.byName.get(name);

  if (!problem) {
    const heading = h('h1', { class: 'detail-title', tabindex: '-1' }, 'Problem not found');
    root.append(h('div', { class: 'empty' },
      heading,
      h('p', {}, `There is no problem called "${name}". It may have been renamed.`),
      h('a', { class: 'btn', href: '#' }, 'Browse all problems')));
    return { heading, title: 'Not found' };
  }

  const heading = h('h1', { class: 'detail-title', tabindex: '-1' }, problem.title);
  const categoryLabel = catalog.categoryLabel.get(problem.category) || problem.category;

  /* code panel */
  const codeEl = h('code', {});
  const pre = h('pre', { tabindex: '0' }, codeEl);
  const fileName = h('span', { class: 'file' });

  const copySvg = `<svg viewBox="0 0 20 20" width="16" height="16" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><rect x="8" y="8" width="9" height="9" rx="2"/><path d="M4 12H3a2 2 0 0 1-2-2V3a2 2 0 0 1 2-2h7a2 2 0 0 1 2 2v1"/></svg>`;
  const copyButton = h('button', { type: 'button', class: 'copy-icon-btn', disabled: true, 'aria-label': 'Copy code', title: 'Copy code' });
  copyButton.innerHTML = copySvg;

  const errorBox = h('div', { class: 'code-error', hidden: true });
  const panel = h('div', { role: 'tabpanel', class: 'code-body' }, copyButton, fileName, pre, errorBox);

  let source = '';
  let token = 0; // lets a late response from an earlier tab be ignored
  let current = pickLanguage(problem, state);

  const tabs = problem.languages.map((lang) =>
    h('button', {
      type: 'button', role: 'tab', class: 'tab', id: `tab-${lang}`,
      onClick: () => { actions.rememberLang(lang); show(lang); },
    }, catalog.languages[lang].label));

  const tablist = h('div', {
    role: 'tablist',
    class: 'tabs',
    'aria-label': 'Language',
    onScroll: (e) => {
      const el = e.target;
      const wrap = el.closest('.tabs-wrap');
      if (wrap) {
        const canScrollRight = el.scrollLeft + el.clientWidth < el.scrollWidth - 1;
        const canScrollLeft = el.scrollLeft > 1;
        wrap.classList.toggle('can-scroll-right', canScrollRight);
        wrap.classList.toggle('can-scroll-left', canScrollLeft);
      }
    }
  }, tabs);
  const tabsWrap = h('div', { class: 'tabs-wrap' }, tablist);

  attachCopy(copyButton, () => source, announce);

  async function show(lang) {
    const mine = ++token;
    current = lang;
    problem.languages.forEach((l, i) => {
      const selected = l === lang;
      tabs[i].setAttribute('aria-selected', String(selected));
      tabs[i].tabIndex = selected ? 0 : -1;
    });
    panel.setAttribute('aria-labelledby', `tab-${lang}`);
    fileName.textContent = solutionFileName(problem.name, lang, catalog.languages[lang].ext);
    errorBox.hidden = true;
    pre.hidden = false;
    copyButton.disabled = true;
    source = '';
    codeEl.className = '';
    codeEl.textContent = 'Loading…';

    try {
      const text = await loadSolution(problem, lang, catalog.languages);
      if (mine !== token) return;
      source = text.trimEnd() + '\n';
      paintCode(codeEl, text.trimEnd(), lang);
      copyButton.disabled = false;
      requestAnimationFrame(() => {
        const canScrollRight = tablist.scrollLeft + tablist.clientWidth < tablist.scrollWidth - 1;
        const canScrollLeft = tablist.scrollLeft > 1;
        tabsWrap.classList.toggle('can-scroll-right', canScrollRight);
        tabsWrap.classList.toggle('can-scroll-left', canScrollLeft);
      });
    } catch (err) {
      if (mine !== token) return;
      pre.hidden = true;
      errorBox.hidden = false;
      errorBox.replaceChildren(
        h('p', {}, 'This solution could not be loaded. Check your connection and try again.'),
        h('button', { type: 'button', class: 'btn', onClick: () => show(lang) }, 'Try again'));
    }
  }

  tablist.addEventListener('keydown', (e) => {
    const n = problem.languages.length;
    const i = problem.languages.indexOf(current);
    let next = null;
    if (e.key === 'ArrowRight') next = (i + 1) % n;
    else if (e.key === 'ArrowLeft') next = (i - 1 + n) % n;
    else if (e.key === 'Home') next = 0;
    else if (e.key === 'End') next = n - 1;
    if (next === null) return;
    e.preventDefault();
    tabs[next].focus();
    actions.rememberLang(problem.languages[next]);
    show(problem.languages[next]);
  });

  /* page */
  const authorInfo = catalog.contributors?.[problem.author];
  const authorName = authorInfo?.name || problem.author;
  const authorUrl = authorInfo?.url || `https://github.com/${encodeURIComponent(problem.author)}`;

  root.append(h('article', { class: 'problem' },
    h('a', { class: 'back', href: '#problems' }, 'All problems'),
    heading,
    h('p', { class: 'lede' }, problem.description),
    h('div', { class: 'byline' },
      h('button', { type: 'button', class: 'crumb', onClick: () => actions.openCategory(problem.category) }, categoryLabel),
      levelBadge(problem.difficulty),
      h('span', {}, 'by ',
        h('a', { href: authorUrl, rel: 'noopener' }, '@' + authorName))),
    h('ul', { class: 'tags', 'aria-label': 'Tags' },
      problem.tags.map((t) => h('li', {}, h('button', { type: 'button', class: 'tag', onClick: () => actions.searchTag(t) }, t)))),
    h('section', { class: 'code-panel', 'aria-label': 'Solution' },
      h('div', { class: 'code-bar' }, tabsWrap),
      panel)));

  show(current);
  return { heading, title: problem.title };
}

/* ---------- Home Landing Page ---------- */

export function renderHome(root, catalog, actions) {
  root.replaceChildren();

  const hero = h('section', { class: 'hero' },
    h('span', { class: 'hero-eyebrow' }, h('span', { class: 'eyebrow-dot', 'aria-hidden': 'true' }), 'Free & open source · MIT licensed'),
    h('h1', { class: 'hero-title' }, 'Every snippet you need, ', h('span', { class: 'grad' }, 'clean and tested'), '.'),
    h('p', { class: 'hero-lede' }, 'Short, tested solutions to common programming problems in a dozen languages. Search it, copy it, learn from it — no fluff, no paywalls.'),
    h('div', { class: 'hero-actions' },
      h('a', { class: 'btn primary lg', href: '#problems' }, 'Browse Problems'),
      h('a', { class: 'btn lg', href: '#about' }, 'Learn About Us')
    ),
    h('ul', { class: 'hero-stats', id: 'hero-stats' })
  );

  // Real counts from the catalogue, so the stats never drift from the data.
  const problemCount = catalog.problems.length;
  const languageCount = new Set(catalog.problems.flatMap((p) => p.languages)).size;
  const categoryCount = new Set(catalog.problems.map((p) => p.category)).size;
  hero.querySelector('#hero-stats').replaceChildren(
    h('li', {}, h('span', { class: 'stat-num' }, String(problemCount)), h('span', { class: 'stat-label' }, 'Problems')),
    h('li', {}, h('span', { class: 'stat-num' }, String(languageCount)), h('span', { class: 'stat-label' }, 'Languages')),
    h('li', {}, h('span', { class: 'stat-num' }, String(categoryCount)), h('span', { class: 'stat-label' }, 'Categories'))
  );

  const ICONS = {
    zap: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M13 2 3 14h8l-1 8 10-12h-8l1-8z"/></svg>',
    shield: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M12 2 4 5v6c0 5 3.4 9.4 8 11 4.6-1.6 8-6 8-11V5l-8-3z"/><path d="m9 12 2 2 4-4"/></svg>',
    layers: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="m12 2 9 5-9 5-9-5 9-5z"/><path d="m3 12 9 5 9-5"/><path d="m3 17 9 5 9-5"/></svg>'
  };

  const features = h('section', { class: 'features' },
    h('div', { class: 'feature-card' },
      h('span', { class: 'feature-icon', 'aria-hidden': 'true' }),
      h('h3', {}, 'Short & Clean'),
      h('p', {}, 'Every solution is concise, tested, and under 30 lines of code.')
    ),
    h('div', { class: 'feature-card' },
      h('span', { class: 'feature-icon', 'aria-hidden': 'true' }),
      h('h3', {}, '100% Tested'),
      h('p', {}, 'Automated CI test suites run every snippet against real test inputs.')
    ),
    h('div', { class: 'feature-card' },
      h('span', { class: 'feature-icon', 'aria-hidden': 'true' }),
      h('h3', {}, 'Multi-Language'),
      h('p', {}, 'Compare implementations side by side in C, C++, Python, Java, JS, Rust, and more.')
    )
  );
  const iconEls = features.querySelectorAll('.feature-icon');
  iconEls[0].innerHTML = ICONS.zap;
  iconEls[1].innerHTML = ICONS.shield;
  iconEls[2].innerHTML = ICONS.layers;

  const whoForSection = h('section', { class: 'home-section' },
    h('h2', { class: 'section-title' }, "Who It's For"),
    h('div', { class: 'who-grid' },
      h('div', { class: 'who-card' },
        h('h3', {}, 'First-Year Students'),
        h('p', {}, 'Stuck on basic syntax, string manipulation, or file IO for your computer science coursework.')
      ),
      h('div', { class: 'who-card' },
        h('h3', {}, 'Interview Candidates'),
        h('p', {}, 'Reviewing core algorithms and data structures across multiple programming languages before technical rounds.')
      ),
      h('div', { class: 'who-card' },
        h('h3', {}, 'Self-Taught Coders'),
        h('p', {}, 'Looking for clean, minimal standard-library implementations without 20-minute video bloat or outdated forum answers.')
      )
    )
  );

  const faqs = [
    {
      q: 'Is CodePantry completely free to use?',
      a: 'Yes, 100% free and open source under the MIT license. No subscriptions, no accounts, and no paywalls.'
    },
    {
      q: 'Can I copy and paste these solutions directly?',
      a: 'Yes, that is what the copy button is for. All solutions use standard libraries and clean, runnable code.'
    },
    {
      q: 'Will CodePantry magically turn me into a 10x senior engineer overnight without practicing?',
      a: 'Oh, absolutely. Just stare at the screen for 3 seconds, copy a snippet, and immediately demand a 300k salary. In reality, no: you actually have to read the code, understand how it works, and practice.'
    },
    {
      q: 'Why not just search Stack Overflow or YouTube?',
      a: 'Because you do not need a 5-minute sponsor plugin, a 10-minute life story, or 10-year-old broken code. CodePantry gives you tested, clean solutions under 30 lines in seconds.'
    },
    {
      q: 'How are these solutions verified to actually work?',
      a: 'Every solution file is compiled and executed against real test input files in automated CI test pipelines before being published.'
    }
  ];

  const faqItems = faqs.map((f) =>
    h('details', { class: 'faq-item' },
      h('summary', { class: 'faq-question' }, f.q),
      h('p', { class: 'faq-answer' }, f.a)
    )
  );

  const faqSection = h('section', { class: 'home-section' },
    h('h2', { class: 'section-title' }, 'Frequently Asked Questions'),
    h('div', { class: 'faq-list' }, faqItems)
  );

  root.append(hero, features, whoForSection, faqSection);
}

/* ---------- About Page ---------- */

export function renderAbout(root) {
  root.replaceChildren();

  const article = h('article', { class: 'about-page' },
    h('h1', { class: 'detail-title' }, 'About CodePantry'),
    h('p', { class: 'lede' }, 'Built by students, for students. Free and open source under the MIT license.'),

    h('section', { class: 'about-section' },
      h('h2', {}, 'Why CodePantry?'),
      h('p', {}, 'Every programming student hits the same wall: "How do I read a file in C++?", "How do I reverse a string in Python?", or "How do I solve Two Sum in Java?". Answers exist, but they are often scattered across long blog posts, videos, or outdated forum threads.'),
      h('p', {}, 'CodePantry provides one clean, fast place where every solution is short, tested by automated CI test suites, and viewable in multiple languages side by side.')
    ),

    h('section', { class: 'about-section' },
      h('h2', {}, 'Key Features'),
      h('ul', { class: 'about-list' },
        h('li', {}, h('strong', {}, 'Fast & Lightweight: '), 'Plain HTML, CSS, and JS with zero framework bloat and instant loading.'),
        h('li', {}, h('strong', {}, 'Tested Code: '), 'Every solution is validated against automated test cases before publication.'),
        h('li', {}, h('strong', {}, 'One-Tap Copy: '), 'Instantly copy code to your clipboard with clean formatting.'),
        h('li', {}, h('strong', {}, 'Open Source: '), 'Anyone can contribute new problems or language solutions on GitHub.')
      )
    ),

    h('section', { class: 'about-section' },
      h('h2', {}, 'How to Contribute'),
      h('p', {}, 'CodePantry is driven by a single manifest file (problems.json) and solution folders. Adding a problem or solution is as simple as opening a pull request.'),
      h('a', { class: 'btn primary', href: 'https://github.com/', rel: 'noopener' }, 'View on GitHub')
    )
  );

  root.append(article);
}

/* ---------- Load failure ---------- */

export function renderFatal(root, err) {
  const fromFile = location.protocol === 'file:';
  root.replaceChildren(h('div', { class: 'empty' },
    h('h1', { class: 'detail-title' }, 'CodePantry could not load'),
    h('p', {}, fromFile
      ? 'This page was opened as a file. It loads its data with fetch, so it has to be opened through a local server:'
      : err.message),
    fromFile ? h('pre', { class: 'plain' }, h('code', {}, 'python3 -m http.server 8000')) : null,
    fromFile ? h('p', {}, 'Then open http://localhost:8000') : null));
}
