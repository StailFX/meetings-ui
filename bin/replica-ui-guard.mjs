#!/usr/bin/env node
/**
 * replica-ui-guard — запрет нативных контролов форм.
 * Падает (exit 1), если в исходниках встречаются <select, <details, <summary,
 * input type="date"/"datetime-local"/"month"/"week"/"time", type="checkbox", type="radio".
 *
 * Использование: replica-ui-guard [папки...]   (по умолчанию: src)
 *   --ext .ts,.tsx,.js,.jsx,.html,.vue   расширения файлов
 */
import { readdirSync, readFileSync, statSync } from 'node:fs';
import { extname, join, relative } from 'node:path';

const RULES = [
  { id: 'progress', re: /<(progress|meter)[\s>/]/i, hint: 'используйте ProgressBar из @replica/ui' },
  { id: 'select', re: /<select[\s>/]/i, hint: 'используйте Select или Combobox из @replica/ui' },
  { id: 'details', re: /<details[\s>/]/i, hint: 'используйте Disclosure из @replica/ui' },
  { id: 'summary', re: /<summary[\s>/]/i, hint: 'используйте Disclosure из @replica/ui' },
  {
    id: 'input-date',
    re: /type\s*[=:]\s*\{?\s*["'`](date|datetime-local|month|week|time)["'`]/i,
    hint: 'используйте DatePicker из @replica/ui',
  },
  { id: 'input-checkbox', re: /type\s*[=:]\s*\{?\s*["'`]checkbox["'`]/i, hint: 'используйте Checkbox или Switch из @replica/ui' },
  { id: 'input-radio', re: /type\s*[=:]\s*\{?\s*["'`]radio["'`]/i, hint: 'используйте Select или Tabs из @replica/ui' },
];

// JSX names starting with an uppercase letter refer to components.
const JSX_RULES = RULES.map(rule => rule.re.source.startsWith('<')
  ? { ...rule, re: new RegExp(rule.re.source) }
  : rule);

// The kit alone owns DOM primitives. Apps compose the public components instead.
const APP_RULES = [
  { id: 'primitive', re: /<(button|input|textarea|dialog|datalist)[\s>/]/, hint: 'используйте компоненты @replica/ui' },
  { id: 'styled-control', re: /\bstyled\s*(?:\.\s*(?:button|input|textarea|select)\b|\(\s*['"](?:button|input|textarea|select)['"])/, hint: 'стилизуйте компонент кита' },
  { id: 'native-dialog', re: /(?:^|[^\w$.])(?:(?:window|globalThis)\s*\.\s*)?(?:alert|confirm|prompt)\s*\(/, hint: 'используйте Dialog или Toast' },
  { id: 'media-controls', re: /<(?:audio|video)\b[^>]*\scontrols\b/, hint: 'используйте плеер с кнопками кита' },
];

const SKIP_DIRS = new Set(['node_modules', 'dist', 'build', 'coverage', '.git']);

export function scanSource(text, rules = RULES) {
  const hits = [];
  const lines = text.split(/\r?\n/);
  lines.forEach((line, i) => {
    for (const rule of rules) {
      if (rule.re.test(line + "\n")) hits.push({ line: i + 1, rule: rule.id, hint: rule.hint, text: line.trim() });
    }
  });
  return hits;
}

function walk(dir, exts, out) {
  let entries;
  try {
    entries = readdirSync(dir);
  } catch {
    return out;
  }
  for (const name of entries) {
    if (SKIP_DIRS.has(name)) continue;
    const full = join(dir, name);
    const st = statSync(full);
    if (st.isDirectory()) walk(full, exts, out);
    else if (exts.has(extname(name))) out.push(full);
  }
  return out;
}

export function runGuard(dirs, exts = ['.ts', '.tsx', '.js', '.jsx', '.mjs', '.cjs', '.html', '.vue'], app = false) {
  const extSet = new Set(exts);
  const files = [];
  for (const d of dirs) {
    let st;
    try {
      st = statSync(d);
    } catch {
      continue;
    }
    if (st.isDirectory()) walk(d, extSet, files);
    else files.push(d);
  }
  const problems = [];
  for (const f of files) {
    const rules = /\.(html|vue)$/i.test(f) ? RULES : JSX_RULES;
    for (const hit of scanSource(readFileSync(f, 'utf8'), app ? [...rules, ...APP_RULES] : rules)) problems.push({ file: f, ...hit });
  }
  return { files: files.length, problems };
}

const isMain = (() => {
  try {
    const argv1 = process.argv[1] ? new URL(`file://${process.argv[1]}`).pathname : '';
    return import.meta.url.endsWith(argv1) || argv1.endsWith('replica-ui-guard') || argv1.endsWith('replica-ui-guard.mjs');
  } catch {
    return false;
  }
})();

if (isMain) {
  const args = process.argv.slice(2);
  let exts;
  let app = false;
  const dirs = [];
  for (let i = 0; i < args.length; i++) {
    if (args[i] === '--app') app = true;
    else if (args[i] === '--ext') exts = (args[++i] ?? '').split(',').filter(Boolean);
    else if (args[i] === '-h' || args[i] === '--help') {
      console.log('replica-ui-guard [--app] [папки...] [--ext .ts,.tsx]');
      process.exit(0);
    } else dirs.push(args[i]);
  }
  const { files, problems } = runGuard(dirs.length ? dirs : ['src'], exts, app);
  if (problems.length) {
    console.error(`replica-ui-guard: найдено нативных контролов форм: ${problems.length}`);
    for (const p of problems) {
      console.error(`  ${relative(process.cwd(), p.file)}:${p.line}  [${p.rule}] ${p.text}\n    → ${p.hint}`);
    }
    process.exit(1);
  }
  console.log(`replica-ui-guard: ок, проверено файлов: ${files}`);
}
