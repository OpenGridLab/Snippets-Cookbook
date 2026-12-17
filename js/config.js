// Site-wide settings. Change them here, nowhere else.

export const CONFIG = {
  title: 'CodePantry',
  version: '0.1.0',
  // Set this once the repository exists, e.g. 'https://github.com/our-org/codepantry'.
  // While it is empty, the GitHub link in the header stays hidden.
  repoUrl: 'https://github.com/OpenGridLab/Snippets-Cookbook',
  // Opening a problem shows this language first (unless the person chose another before).
  defaultLanguage: 'python',
  // The list renders this many problems at a time.
  pageSize: 50,
};

// two-sum -> TwoSum
export function toPascalCase(name) {
  return name
    .split('-')
    .map((part) => part.charAt(0).toUpperCase() + part.slice(1))
    .join('');
}

// The one place that decides a solution's file name.
// Java needs the file name to match its public class, and class names can't
// contain hyphens, so Java files are PascalCase. tools/common.py has the same rule.
export function solutionFileName(name, lang, ext) {
  const base = lang === 'java' ? toPascalCase(name) : name;
  return `${base}.${ext}`;
}

export function solutionPath(name, lang, ext) {
  return `solutions/${lang}/${solutionFileName(name, lang, ext)}`;
}
