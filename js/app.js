// Startup: load the data, build the page once, then react to state changes.

import { CONFIG } from './config.js';
import { loadAll } from './data.js';
import { state, setState, subscribe } from './state.js';
import { filterProblems, countByCategory, activeFilterCount } from './search.js';
import { createFilters, createSummary, createList, renderDetail, renderHome, renderAbout, renderFatal, announce } from './ui.js';
import { createPanel } from './panel.js';

const $ = (id) => document.getElementById(id);

const main = $('main');
const topWrap = $('top-wrap');
const searchBox = $('q');
const themeButton = $('theme');
const homeView = $('view-home');
const listView = $('view-list');
const aboutView = $('view-about');
const detailView = $('view-detail');
const filterButton = $('filter-btn');
const filterBadge = $('filter-badge');
const applyButton = $('panel-apply');
const searchFilterBar = document.querySelector('.search-filter-bar');

/* ---------- Theme ---------- */

const systemDark = matchMedia('(prefers-color-scheme: dark)');
const currentTheme = () => state.theme || (systemDark.matches ? 'dark' : 'light');

function applyTheme() {
  const theme = currentTheme();
  document.documentElement.dataset.theme = theme;
  const next = theme === 'dark' ? 'Light' : 'Dark';
  themeButton.textContent = next;
  themeButton.title = `Switch to ${next.toLowerCase()} theme`;
}

/* ---------- Routing ---------- */

function readRoute() {
  try {
    const route = decodeURIComponent(location.hash.slice(1)).trim();
    return route || 'home';
  } catch {
    return 'home';
  }
}

function goToList() {
  if (location.hash !== '#problems') location.hash = '#problems';
}

/* ---------- Start ---------- */

async function start() {
  applyTheme();
  document.title = CONFIG.title;
  $('version').textContent = `Version ${CONFIG.version}`;
  if (CONFIG.repoUrl) {
    const repo = $('repo');
    repo.href = CONFIG.repoUrl;
    repo.hidden = false;
  }

  let catalog;
  try {
    catalog = await loadAll();
  } catch (err) {
    renderFatal(main, err);
    return;
  }

  const panel = createPanel({ button: filterButton, panel: $('panel'), backdrop: $('backdrop') });

  const reset = { category: 'all', difficulty: 'all', langFilter: 'all', sort: 'default' };
  const actions = {
    // Changing any filter takes you back to the list, where the result shows.
    setCategory(id) { setState({ category: id }); goToList(); },
    setDifficulty(level) { setState({ difficulty: level }); goToList(); },
    setLangFilter(lang) { setState(lang === 'all' ? { langFilter: lang } : { langFilter: lang, lang }); goToList(); },
    setSort(sort) { setState({ sort }); goToList(); },
    resetFilters() { setState(reset); goToList(); },
    clearFilters() { searchBox.value = ''; setState({ query: '', ...reset }); },
    openCategory(id) { searchBox.value = ''; setState({ query: '', category: id }); goToList(); },
    searchTag(tag) { searchBox.value = tag; setState({ query: tag, category: 'all' }); goToList(); },
    rememberLang(lang) { setState({ lang }); },
  };

  const filters = createFilters($('panel-body'), catalog, actions);
  const summary = createSummary($('summary'), actions);
  const list = createList($('results'), catalog, actions);

  function updateList() {
    const shown = filterProblems(catalog.problems, state);
    const forCounts = filterProblems(catalog.problems, state, 'category');
    filters.update(state, { total: forCounts.length, byCategory: countByCategory(forCounts) });
    summary.update(state, shown.length);
    list.update(shown);

    const active = activeFilterCount(state);
    filterBadge.hidden = active === 0;
    filterBadge.textContent = String(active);
    filterButton.setAttribute('aria-label', active ? `Filters, ${active} active` : 'Filters');
    applyButton.textContent = shown.length === 0 ? 'No problems' : `Show ${shown.length} problem${shown.length === 1 ? '' : 's'}`;
    if (state.query) announce(`${shown.length} problem${shown.length === 1 ? '' : 's'} found`);
  }

  function animateView(viewEl) {
    viewEl.classList.remove('page-in');
    void viewEl.offsetWidth;
    viewEl.classList.add('page-in');
  }

  function showRoute() {
    const route = state.route || 'home';

    homeView.hidden = true;
    listView.hidden = true;
    aboutView.hidden = true;
    detailView.hidden = true;

    if (topWrap) {
      topWrap.hidden = route === 'home';
    }

    $('nav-home')?.classList.toggle('active', route === 'home');
    $('nav-problems')?.classList.toggle('active', route === 'problems');
    $('nav-about')?.classList.toggle('active', route === 'about');

    if (searchFilterBar) {
      searchFilterBar.hidden = route !== 'problems';
    }

    if (route === 'home') {
      homeView.hidden = false;
      renderHome(homeView, catalog, actions);
      animateView(homeView);
      document.title = `${CONFIG.title} : Home`;
      window.scrollTo(0, 0);
    } else if (route === 'about') {
      aboutView.hidden = false;
      renderAbout(aboutView);
      animateView(aboutView);
      document.title = `About : ${CONFIG.title}`;
      window.scrollTo(0, 0);
    } else if (route === 'problems') {
      listView.hidden = false;
      updateList();
      animateView(listView);
      document.title = `Problems : ${CONFIG.title}`;
    } else {
      detailView.hidden = false;
      const { heading, title } = renderDetail(detailView, catalog, route, state, actions);
      animateView(detailView);
      document.title = `${title} : ${CONFIG.title}`;
      window.scrollTo(0, 0);
      if (!panel.isOpen()) heading.focus({ preventScroll: true });
    }
  }

  main.querySelector('.loading')?.remove();
  state.route = readRoute();
  updateList(); // the panel needs its contents even when a problem is open
  showRoute();

  subscribe((changed) => {
    if ('theme' in changed) applyTheme();
    if ('route' in changed) showRoute();
    else if (['query', 'category', 'difficulty', 'langFilter', 'sort'].some((k) => k in changed)) updateList();
  });

  /* events */
  window.addEventListener('hashchange', () => setState({ route: readRoute() }));
  themeButton.addEventListener('click', () => setState({ theme: currentTheme() === 'dark' ? 'light' : 'dark' }));
  systemDark.addEventListener('change', () => { if (!state.theme) applyTheme(); });
  $('panel-clear').addEventListener('click', actions.resetFilters);

  searchBox.addEventListener('input', () => {
    setState({ query: searchBox.value });
    goToList();
  });
  searchBox.addEventListener('keydown', (e) => {
    if (e.key !== 'Escape') return;
    if (searchBox.value) { searchBox.value = ''; setState({ query: '' }); }
    else searchBox.blur();
  });
  document.addEventListener('keydown', (e) => {
    const t = e.target;
    const typing = t instanceof HTMLElement && (t.isContentEditable || /^(INPUT|TEXTAREA|SELECT)$/.test(t.tagName));
    if (e.key === '/' && !typing && !e.metaKey && !e.ctrlKey && !e.altKey) {
      e.preventDefault();
      panel.close();
      searchBox.focus();
    }
  });
}

start();
