// Loads the manifest once, and solution files only when they are needed.

import { solutionPath } from './config.js';
import { buildIndex } from './search.js';

async function getJSON(url) {
  const res = await fetch(url, { cache: 'no-cache' });
  if (!res.ok && res.status !== 304) throw new Error(`Could not load ${url} (HTTP ${res.status}).`);
  return res.json();
}

export async function loadAll() {
  const [manifest, categories, languages, contributors] = await Promise.all([
    getJSON('problems.json'),
    getJSON('data/categories.json'),
    getJSON('data/languages.json'),
    getJSON('data/contributors.json').catch(() => ({})),
  ]);

  const order = Object.keys(languages);
  const problems = [];
  for (const raw of manifest.problems || []) {
    // Languages that aren't in languages.json are ignored completely.
    // The rest follow the order of languages.json, so tabs look the same everywhere.
    const known = order.filter((l) => (raw.languages || []).includes(l));
    if (known.length === 0) continue;
    const p = { ...raw, languages: known, tags: raw.tags || [] };
    buildIndex(p);
    problems.push(p);
  }

  return {
    problems,
    categories,
    languages,
    contributors,
    byName: new Map(problems.map((p) => [p.name, p])),
    categoryLabel: new Map(categories.map((c) => [c.id, c.label])),
  };
}

// path -> Promise<string>. A file is fetched at most once.
const cache = new Map();

export function loadSolution(problem, lang, languages) {
  if (!problem.languages.includes(lang) || !languages[lang]) {
    return Promise.reject(new Error(`${problem.name} has no ${lang} solution.`));
  }
  const path = solutionPath(problem.name, lang, languages[lang].ext);
  if (!cache.has(path)) {
    const request = fetch(path, { cache: 'no-cache' }).then((res) => {
      if (!res.ok && res.status !== 304) throw new Error(`Could not load ${path} (HTTP ${res.status}).`);
      return res.text();
    });
    // If it fails, forget it so the next try fetches again.
    request.catch(() => cache.delete(path));
    cache.set(path, request);
  }
  return cache.get(path);
}
