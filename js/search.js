// Search and filter logic. Pure functions: no DOM in here.

const RANK = { beginner: 1, intermediate: 2, advanced: 3 };

// Lowercase and strip accents so "Café" matches "cafe".
const norm = (s) => s.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '');

// Precompute the lowercase text once per problem, not on every keystroke.
export function buildIndex(problem) {
  problem._s = {
    title: norm(problem.title),
    tags: problem.tags.map(norm),
    desc: norm(problem.description),
  };
}

function tokenize(query) {
  return norm(query).split(/\s+/).filter(Boolean);
}

// 0 means "does not match". Every word the person typed must match something.
function scoreFor(problem, tokens) {
  const { title, tags, desc } = problem._s;
  let total = 0;
  for (const t of tokens) {
    let s = 0;
    if (title.includes(t)) s += title.startsWith(t) ? 6 : 4;
    if (tags.includes(t)) s += 5;
    else if (tags.some((x) => x.includes(t))) s += 3;
    if (desc.includes(t)) s += 1;
    if (s === 0) return 0;
    total += s;
  }
  return total;
}

// Apply the search box and all filters. Pass ignore = 'category' to get the
// list as it would look with the category filter off (used for the counts).
export function filterProblems(problems, state, ignore = null) {
  const tokens = tokenize(state.query);
  const out = [];
  for (const p of problems) {
    if (ignore !== 'category' && state.category !== 'all' && p.category !== state.category) continue;
    if (state.difficulty !== 'all' && p.difficulty !== state.difficulty) continue;
    if (state.langFilter !== 'all' && !p.languages.includes(state.langFilter)) continue;
    const score = tokens.length ? scoreFor(p, tokens) : 1;
    if (score === 0) continue;
    out.push({ p, score });
  }
  // Best matches first. The sort is stable, so ties keep the manifest order.
  if (tokens.length) out.sort((a, b) => b.score - a.score);
  // An explicit sort by level keeps that order within each level.
  if (state.sort === 'easiest') out.sort((a, b) => RANK[a.p.difficulty] - RANK[b.p.difficulty]);
  else if (state.sort === 'hardest') out.sort((a, b) => RANK[b.p.difficulty] - RANK[a.p.difficulty]);
  return out.map((x) => x.p);
}

// How many of category, language, level and sort are set (the search box is not counted).
export function activeFilterCount(state) {
  return [state.category !== 'all', state.langFilter !== 'all',
    state.difficulty !== 'all', state.sort !== 'default'].filter(Boolean).length;
}

export function countByCategory(problems) {
  const counts = new Map();
  for (const p of problems) counts.set(p.category, (counts.get(p.category) || 0) + 1);
  return counts;
}
