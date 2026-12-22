#!/usr/bin/env node
/**
 * replica-ui-guard — запрет нативных контролов форм.
 * Падает (exit 1), если в исходниках встречаются <select, <details, <summary,
 * input type="date"/"datetime-local"/"month"/"week"/"time", type="checkbox", type="radio".
 *
 * Использование: replica-ui-guard [--app] [папки...]   (по умолчанию: src)
 *   --ext .ts,.tsx,.js,.jsx,.html,.vue   расширения файлов (с точкой или без)
 */
import { lstatSync, readdirSync, readFileSync, realpathSync, statSync } from 'node:fs';
import { extname, join, relative, resolve } from 'node:path';
import { pathToFileURL } from 'node:url';

const CONTROL_TAGS = 'button|input|textarea|select|dialog|details|summary|progress|meter|datalist';
const JSX_ATTRS = '(?:[^>{}]|\\{[^{}]*\\})*?';

const RULES = [
  { id: 'progress', re: /<(progress|meter)[\s>/]/i, hint: 'используйте ProgressBar из @replica/ui' },
  { id: 'select', re: /<select[\s>/]/i, hint: 'используйте Select или Combobox из @replica/ui' },
  { id: 'details', re: /<details[\s>/]/i, hint: 'используйте Disclosure из @replica/ui' },
  { id: 'summary', re: /<summary[\s>/]/i, hint: 'используйте Disclosure из @replica/ui' },
  {
    id: 'input-date',
    re: new RegExp(
      `<input\\b${JSX_ATTRS}\\btype\\s*=\\s*(?:\\{\\s*)?["'\`](date|datetime-local|month|week|time)["'\`]` +
        `|\\bcreateElement\\s*\\(\\s*["'\`]input["'\`]\\s*,\\s*\\{[^{}]*?\\btype\\s*:\\s*["'\`](date|datetime-local|month|week|time)["'\`]`,
      'i',
    ),
    hint: 'используйте DatePicker из @replica/ui',
  },
  {
    id: 'input-checkbox',
    re: new RegExp(
      `<input\\b${JSX_ATTRS}\\btype\\s*=\\s*(?:\\{\\s*)?["'\`]checkbox["'\`]` +
        `|\\bcreateElement\\s*\\(\\s*["'\`]input["'\`]\\s*,\\s*\\{[^{}]*?\\btype\\s*:\\s*["'\`]checkbox["'\`]`,
      'i',
    ),
    hint: 'используйте Checkbox или Switch из @replica/ui',
  },
  {
    id: 'input-radio',
    re: new RegExp(
      `<input\\b${JSX_ATTRS}\\btype\\s*=\\s*(?:\\{\\s*)?["'\`]radio["'\`]` +
        `|\\bcreateElement\\s*\\(\\s*["'\`]input["'\`]\\s*,\\s*\\{[^{}]*?\\btype\\s*:\\s*["'\`]radio["'\`]`,
      'i',
    ),
    hint: 'используйте Select или Tabs из @replica/ui',
  },
];

// JSX names starting with an uppercase letter refer to components.
const JSX_RULES = RULES.map((rule) =>
  rule.re.source.startsWith('<') ? { ...rule, re: new RegExp(rule.re.source) } : rule,
);

// The kit alone owns DOM primitives. Apps compose the public components instead.
const APP_RULES = [
  { id: 'primitive', re: /<(button|input|textarea|dialog|datalist)[\s>/]/, hint: 'используйте компоненты @replica/ui' },
  {
    id: 'styled-control',
    re: new RegExp(`\\bstyled\\s*(?:\\.\\s*(?:${CONTROL_TAGS})\\b|\\(\\s*['"\`](?:${CONTROL_TAGS})['"\`])`),
    hint: 'стилизуйте компонент кита',
  },
  {
    id: 'native-dialog',
    re: /(?<![\w$.])(?:(?:window|globalThis)\s*\.\s*)?(?:alert|confirm|prompt)\s*\(/,
    hint: 'используйте Dialog или Toast',
  },
  {
    id: 'media-controls',
    re: new RegExp(`<(?:audio|video)\\b${JSX_ATTRS}\\scontrols\\b`),
    hint: 'используйте плеер с кнопками кита',
  },
];

const HTML_APP_RULES = APP_RULES.map((rule) =>
  rule.re.source.startsWith('<') ? { ...rule, re: new RegExp(rule.re.source, 'i') } : rule,
);

const SKIP_DIRS = new Set(['node_modules', 'dist', 'build', 'coverage', '.git']);

const KEEP_STRING_VALUE = new RegExp(
  `^(?:date|datetime-local|month|week|time|checkbox|radio|${CONTROL_TAGS})$`,
  'i',
);

const REGEX_PREFIX_KEYWORDS = new Set([
  'return',
  'case',
  'throw',
  'in',
  'of',
  'typeof',
  'void',
  'delete',
  'new',
  'await',
  'yield',
  'else',
  'do',
]);

const REGEX_PREFIX_PUNCT = new Set(['=', '(', ',', '[', '!', '&', '|', '?', ':', ';', '{', '~', '^', '+', '-', '*', '%', '>']);

function maskKeepingNewlines(slice) {
  return slice.replace(/[^\r\n]/g, ' ');
}

function scanTemplateSegment(text, start, out, templateStack) {
  const n = text.length;
  let i = start;
  while (i < n) {
    const ch = text[i];
    if (ch === '\\' && i + 1 < n) {
      out.push(' ', text[i + 1] === '\n' || text[i + 1] === '\r' ? text[i + 1] : ' ');
      i += 2;
      continue;
    }
    if (ch === '`') {
      out.push('`');
      return i + 1;
    }
    if (ch === '$' && text[i + 1] === '{') {
      out.push('$', '{');
      templateStack.push(0);
      return i + 2;
    }
    out.push(ch === '\n' || ch === '\r' ? ch : ' ');
    i += 1;
  }
  return i;
}

/**
 * Removes JS/TS comments, regex bodies, and non-keyword string/template contents
 * while preserving exact character offsets and line breaks.
 */
function sanitizeJs(text) {
  const n = text.length;
  const out = [];
  const templateStack = [];
  let canStartRegex = true;
  let i = 0;

  while (i < n) {
    const ch = text[i];
    const next = i + 1 < n ? text[i + 1] : '';

    // Line comment // ...
    if (ch === '/' && next === '/') {
      const start = i;
      i += 2;
      while (i < n && text[i] !== '\n' && text[i] !== '\r') i += 1;
      out.push(maskKeepingNewlines(text.slice(start, i)));
      continue;
    }

    // Block comment /* ... */
    if (ch === '/' && next === '*') {
      const start = i;
      i += 2;
      while (i < n && !(text[i] === '*' && text[i + 1] === '/')) i += 1;
      if (i < n) i += 2;
      out.push(maskKeepingNewlines(text.slice(start, i)));
      continue;
    }

    // Regex literal /.../flags (avoid confusing with </tag> or />)
    if (ch === '/' && canStartRegex && next !== '' && next !== '>' && next !== '\n' && next !== '\r') {
      let j = i + 1;
      let inClass = false;
      let closed = false;
      while (j < n && text[j] !== '\n' && text[j] !== '\r') {
        if (text[j] === '\\') {
          j += 2;
          continue;
        }
        if (text[j] === '[') inClass = true;
        else if (text[j] === ']') inClass = false;
        else if (text[j] === '/' && !inClass) {
          closed = true;
          break;
        }
        j += 1;
      }
      if (closed) {
        out.push('/', maskKeepingNewlines(text.slice(i + 1, j)), '/');
        i = j + 1;
        while (i < n && /[a-z]/i.test(text[i])) {
          out.push(text[i]);
          i += 1;
        }
        canStartRegex = false;
        continue;
      }
    }

    // Single/double quoted strings (ignore JSX apostrophes immediately after letters/digits)
    if (ch === '"' || ch === "'") {
      const prev = i > 0 ? text[i - 1] : '';
      if (prev && /[\p{L}\p{N}]/u.test(prev)) {
        out.push(ch);
        i += 1;
        continue;
      }
      let j = i + 1;
      let closed = false;
      while (j < n) {
        const c = text[j];
        if (c === '\\') {
          j += 2;
          continue;
        }
        if (c === '\n' || c === '\r') break;
        if (c === ch) {
          closed = true;
          break;
        }
        j += 1;
      }
      if (!closed) {
        out.push(ch);
        i += 1;
        continue;
      }
      const inner = text.slice(i + 1, j);
      if (KEEP_STRING_VALUE.test(inner.trim())) {
        out.push(text.slice(i, j + 1));
      } else {
        out.push(ch, maskKeepingNewlines(inner), ch);
      }
      i = j + 1;
      canStartRegex = false;
      continue;
    }

    // Template literal `...`
    if (ch === '`') {
      // Fast check for simple keyword-only template without ${...}, e.g. `date` / `button`
      let j = i + 1;
      let hasExpr = false;
      let closed = false;
      while (j < n) {
        if (text[j] === '\\') {
          j += 2;
          continue;
        }
        if (text[j] === '$' && text[j + 1] === '{') {
          hasExpr = true;
          break;
        }
        if (text[j] === '`') {
          closed = true;
          break;
        }
        j += 1;
      }
      if (closed && !hasExpr) {
        const inner = text.slice(i + 1, j);
        if (KEEP_STRING_VALUE.test(inner.trim())) {
          out.push(text.slice(i, j + 1));
        } else {
          out.push('`', maskKeepingNewlines(inner), '`');
        }
        i = j + 1;
        canStartRegex = false;
        continue;
      }
      out.push('`');
      i = scanTemplateSegment(text, i + 1, out, templateStack);
      canStartRegex = templateStack.length > 0;
      continue;
    }

    // Track braces inside template interpolations
    if (templateStack.length > 0) {
      if (ch === '{') {
        templateStack[templateStack.length - 1] += 1;
        out.push('{');
        i += 1;
        canStartRegex = true;
        continue;
      }
      if (ch === '}') {
        if (templateStack[templateStack.length - 1] === 0) {
          templateStack.pop();
          out.push('}');
          i = scanTemplateSegment(text, i + 1, out, templateStack);
          canStartRegex = templateStack.length > 0;
          continue;
        }
        templateStack[templateStack.length - 1] -= 1;
        out.push('}');
        i += 1;
        canStartRegex = false;
        continue;
      }
    }

    // Identifier / keyword
    if (/[A-Za-z_$]/.test(ch)) {
      const start = i;
      i += 1;
      while (i < n && /[A-Za-z0-9_$]/.test(text[i])) i += 1;
      const word = text.slice(start, i);
      out.push(word);
      canStartRegex = REGEX_PREFIX_KEYWORDS.has(word);
      continue;
    }

    // Number
    if (/[0-9]/.test(ch)) {
      const start = i;
      i += 1;
      while (i < n && /[0-9a-fA-FxXoObBn._]/.test(text[i])) i += 1;
      out.push(text.slice(start, i));
      canStartRegex = false;
      continue;
    }

    // Whitespace preserves canStartRegex
    if (/\s/.test(ch)) {
      out.push(ch);
      i += 1;
      continue;
    }

    out.push(ch);
    if (ch === '<') canStartRegex = false;
    else if (REGEX_PREFIX_PUNCT.has(ch)) canStartRegex = true;
    else canStartRegex = false;
    i += 1;
  }

  return out.join('');
}

function sanitizeHtml(text) {
  let cleaned = text.replace(/<!--[\s\S]*?-->/g, (m) => maskKeepingNewlines(m));
  cleaned = cleaned.replace(/(<script\b[^>]*>)([\s\S]*?)(<\/script>)/gi, (_m, open, body, close) => {
    return `${open}${sanitizeJs(body)}${close}`;
  });
  return cleaned;
}

function buildLineStarts(text) {
  const starts = [0];
  for (let i = 0; i < text.length; i += 1) {
    if (text[i] === '\n') starts.push(i + 1);
  }
  return starts;
}

function lineNumberAt(lineStarts, offset) {
  let lo = 0;
  let hi = lineStarts.length - 1;
  while (lo < hi) {
    const mid = (lo + hi + 1) >> 1;
    if (lineStarts[mid] <= offset) lo = mid;
    else hi = mid - 1;
  }
  return lo + 1;
}

export function scanSource(text, rules = RULES, options = {}) {
  const sanitized = options.isHtml ? sanitizeHtml(text) : sanitizeJs(text);
  const origLines = text.split(/\r?\n/);
  const lineStarts = buildLineStarts(text);
  const hits = [];
  const seen = new Set();

  for (let ruleIndex = 0; ruleIndex < rules.length; ruleIndex += 1) {
    const rule = rules[ruleIndex];
    const flags = rule.re.flags.includes('g') ? rule.re.flags : `${rule.re.flags}g`;
    const re = new RegExp(rule.re.source, flags);
    let m;
    while ((m = re.exec(sanitized)) !== null) {
      const line = lineNumberAt(lineStarts, m.index);
      const dedupKey = `${line}:${rule.id}`;
      if (!seen.has(dedupKey)) {
        seen.add(dedupKey);
        hits.push({ line, rule: rule.id, hint: rule.hint, text: (origLines[line - 1] ?? '').trim(), _order: ruleIndex });
      }
      if (m[0].length === 0) re.lastIndex += 1;
    }
  }

  hits.sort((a, b) => a.line - b.line || a._order - b._order);
  return hits.map(({ _order, ...hit }) => hit);
}

function normalizeExt(ext) {
  const trimmed = ext.trim().toLowerCase();
  if (!trimmed) return '';
  return trimmed.startsWith('.') ? trimmed : `.${trimmed}`;
}

function walk(dir, exts, out, visited) {
  let realDir;
  try {
    realDir = realpathSync(dir);
  } catch {
    return out;
  }
  if (visited.has(realDir)) return out;
  visited.add(realDir);

  let entries;
  try {
    entries = readdirSync(dir);
  } catch {
    return out;
  }
  for (const name of entries) {
    if (SKIP_DIRS.has(name)) continue;
    const full = join(dir, name);
    let lst;
    try {
      lst = lstatSync(full);
    } catch {
      continue;
    }
    if (lst.isSymbolicLink()) {
      let st;
      try {
        st = statSync(full);
      } catch {
        continue;
      }
      if (st.isDirectory()) walk(full, exts, out, visited);
      else if (st.isFile() && exts.has(extname(name).toLowerCase())) out.push(full);
    } else if (lst.isDirectory()) {
      walk(full, exts, out, visited);
    } else if (lst.isFile() && exts.has(extname(name).toLowerCase())) {
      out.push(full);
    }
  }
  return out;
}

export function runGuard(dirs, exts = ['.ts', '.tsx', '.js', '.jsx', '.mjs', '.cjs', '.html', '.vue'], app = false) {
  const extSet = new Set(exts.map(normalizeExt).filter(Boolean));
  const files = [];
  const missing = [];
  const visited = new Set();

  for (const d of dirs) {
    let st;
    try {
      st = statSync(d);
    } catch {
      missing.push(d);
      continue;
    }
    if (st.isDirectory()) walk(d, extSet, files, visited);
    else if (st.isFile()) files.push(d);
  }

  const problems = [];
  for (const f of files) {
    const isHtml = /\.(html|vue)$/i.test(f);
    const baseRules = isHtml ? RULES : JSX_RULES;
    const appRules = isHtml ? HTML_APP_RULES : APP_RULES;
    const rules = app ? [...baseRules, ...appRules] : baseRules;
    for (const hit of scanSource(readFileSync(f, 'utf8'), rules, { isHtml })) {
      problems.push({ file: f, ...hit });
    }
  }
  return { files: files.length, problems, missing };
}

const isMain = (() => {
  if (!process.argv[1]) return false;
  try {
    const direct = pathToFileURL(resolve(process.argv[1])).href;
    if (import.meta.url === direct) return true;
    return import.meta.url === pathToFileURL(realpathSync(process.argv[1])).href;
  } catch {
    return false;
  }
})();

if (isMain) {
  const args = process.argv.slice(2);
  let exts;
  let app = false;
  const dirs = [];
  for (let i = 0; i < args.length; i += 1) {
    if (args[i] === '--app') app = true;
    else if (args[i] === '--ext') exts = (args[++i] ?? '').split(',').map(normalizeExt).filter(Boolean);
    else if (args[i] === '-h' || args[i] === '--help') {
      console.log('replica-ui-guard [--app] [папки...] [--ext .ts,.tsx]');
      process.exit(0);
    } else dirs.push(args[i]);
  }
  const { files, problems, missing } = runGuard(dirs.length ? dirs : ['src'], exts, app);
  if (missing.length) {
    for (const m of missing) {
      console.error(`replica-ui-guard: путь не найден: ${m}`);
    }
    process.exit(1);
  }
  if (problems.length) {
    console.error(`replica-ui-guard: найдено нативных контролов форм: ${problems.length}`);
    for (const p of problems) {
      console.error(`  ${relative(process.cwd(), p.file)}:${p.line}  [${p.rule}] ${p.text}\n    → ${p.hint}`);
    }
    process.exit(1);
  }
  console.log(`replica-ui-guard: ок, проверено файлов: ${files}`);
}
