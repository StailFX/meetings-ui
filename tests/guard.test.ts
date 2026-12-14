import { execFileSync } from 'node:child_process';
import { mkdtempSync, writeFileSync, mkdirSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join, resolve } from 'node:path';

const BIN = resolve(__dirname, '../bin/replica-ui-guard.mjs');

function run(dir: string, ...args: string[]): { code: number; out: string } {
  try {
    const out = execFileSync(process.execPath, [BIN, ...args, dir], { encoding: 'utf8', stdio: 'pipe' });
    return { code: 0, out };
  } catch (e) {
    const err = e as { status: number; stderr: string };
    return { code: err.status, out: err.stderr };
  }
}

function fixture(files: Record<string, string>): string {
  const dir = mkdtempSync(join(tmpdir(), 'rui-guard-'));
  for (const [name, text] of Object.entries(files)) {
    mkdirSync(join(dir, name, '..'), { recursive: true });
    writeFileSync(join(dir, name), text);
  }
  return dir;
}

const lt = '<';

describe('replica-ui-guard', () => {
  it('проходит на src кита', () => {
    const r = run(resolve(__dirname, '../src'));
    expect(r.code).toBe(0);
  });

  it('distinguishes JSX components from native HTML elements', () => {
    const kit = fixture({ 'src/App.tsx': '<Select /> <Details /> <Summary /> <Progress />' });
    expect(run(join(kit, 'src')).code).toBe(0);
    const html = fixture({ 'src/index.html': '<SELECT></SELECT>' });
    expect(run(join(html, 'src')).code).toBe(1);
  });

  it.each([
    ['progress', '<progress value="1" />'],
    ['meter', '<meter value="1" />'],
    ['select', `const a = ${lt}select value="x" />;`],
    ['details', `${lt}details open>${lt}/details>`],
    ['summary', `${lt}summary>x${lt}/summary>`],
    ['date', `${lt}input type="date" />`],
    ['date в фигурных скобках', `${lt}input type={'date'} />`],
    ['datetime-local', `${lt}input type="datetime-local" />`],
    ['checkbox', `${lt}input type="checkbox" />`],
    ['radio', `${lt}input type='radio' />`],
    ['createElement-объект', `el = { type: "checkbox" }`],
  ])('падает на %s', (_name, code) => {
    const dir = fixture({ 'src/App.tsx': code });
    const r = run(join(dir, 'src'));
    expect(r.code).toBe(1);
    expect(r.out).toContain('App.tsx:1');
  });

  it('разрешает text/email/password, textarea и hidden', () => {
    const dir = fixture({
      'src/ok.tsx': [`${lt}input type="text" />`, `${lt}input type="email" />`, `${lt}input type="password" />`, `${lt}textarea />`, `${lt}input type="hidden" />`, `${lt}input type="file" />`].join('\n'),
    });
    expect(run(join(dir, 'src')).code).toBe(0);
  });

  it('пропускает node_modules и dist', () => {
    const dir = fixture({ 'src/node_modules/x.js': `${lt}select>`, 'src/dist/y.js': `${lt}details>` });
    expect(run(join(dir, 'src')).code).toBe(0);
  });
});

it('application policy rejects browser dialogs, native controls and styled DOM buttons', () => {
  const dir = fixture({ 'bad.tsx': [
    'window.confirm("Выйти?")', 'alert("Нет")', 'window.prompt("Имя")',
    '<input />', '<button />', '<textarea />', '<dialog />', 'const A = styled.button', '<audio controls />',
  ].join('\n') });
  const result = run(dir, '--app');
  expect(result.code).toBe(1);
  for (let i = 1; i <= 9; i++) expect(result.out).toContain('bad.tsx:' + i);
  const good = fixture({ 'app.tsx': '<Button />; <ButtonBase />; <Dialog />; <audio preload="none" />' });
  expect(run(good, '--app').code).toBe(0);
});

it('rejects a native button even if props start on the next line', () => {
  expect(run(fixture({ 'App.tsx': '<button\n type="button" />' }), '--app').code).toBe(1);
});
