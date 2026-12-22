import { execFileSync } from 'node:child_process';
import { mkdtempSync, writeFileSync, mkdirSync, rmSync, symlinkSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join, resolve } from 'node:path';

const BIN = resolve(__dirname, '../bin/replica-ui-guard.mjs');
const tempDirs: string[] = [];

afterAll(() => {
  for (const dir of tempDirs) {
    rmSync(dir, { recursive: true, force: true });
  }
  tempDirs.length = 0;
});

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
  tempDirs.push(dir);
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
    ['createElement-вызов', `React.createElement("input", { type: "checkbox" })`],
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

it('catches multi-line audio controls and multi-line styled controls under --app', () => {
  const audioDir = fixture({ 'Player.tsx': '<audio\n  src="a.mp3"\n  controls\n/>' });
  const audioRes = run(audioDir, '--app');
  expect(audioRes.code).toBe(1);
  expect(audioRes.out).toContain('[media-controls]');

  const styledDot = fixture({ 'Btn.tsx': 'const B = styled\n  .button`color: red;`' });
  expect(run(styledDot, '--app').code).toBe(1);

  const styledCall = fixture({ 'Btn.tsx': "const B = styled(\n  'button'\n)`color: red;`" });
  expect(run(styledCall, '--app').code).toBe(1);

  const styledOthers = fixture({
    'Controls.tsx': [
      'const D = styled.dialog``;',
      'const E = styled.details``;',
      'const S = styled.summary``;',
      'const P = styled.progress``;',
      'const M = styled.meter``;',
      'const L = styled.datalist``;',
    ].join('\n'),
  });
  const othersRes = run(styledOthers, '--app');
  expect(othersRes.code).toBe(1);
  for (let i = 1; i <= 6; i++) expect(othersRes.out).toContain(`Controls.tsx:${i}`);
});

it('ignores comments, non-JSX strings, and plain JS object literals', () => {
  const dir = fixture({
    'Clean.tsx': [
      '// Не используйте <select>, <button>, alert("x") или styled.button',
      '/* <details><summary>comment</summary></details>',
      '   <audio controls />',
      '   window.confirm("ok") */',
      'const doc = "use <select> or alert(1) or <button>";',
      'const tmpl = `example <input type="date" /> and <dialog />`;',
      "const schema = [{ type: 'date' }, { type: 'checkbox' }, { type: 'radio' }];",
      'export const view = <p>Don\'t worry about <Button>it\'s fine</Button></p>;',
    ].join('\n'),
  });
  expect(run(dir, '--app').code).toBe(0);
});

it('matches HTML tags case-insensitively under --app', () => {
  const dir = fixture({ 'index.html': '<BUTTON>Ok</BUTTON>\n<AUDIO CONTROLS></AUDIO>' });
  const res = run(dir, '--app');
  expect(res.code).toBe(1);
  expect(res.out).toContain('index.html:1');
  expect(res.out).toContain('index.html:2');
});

it('fails with non-zero exit code when target path does not exist', () => {
  const missing = join(tmpdir(), `rui-guard-missing-${Date.now()}-${Math.random().toString(36).slice(2)}`);
  const res = run(missing);
  expect(res.code).toBe(1);
  expect(res.out).toContain(missing);
});

it('normalizes --ext values with or without leading dots', () => {
  const dir = fixture({
    'src/App.tsx': '<select />',
    'src/ignored.js': '<select />',
  });
  const onlyJs = run(join(dir, 'src'), '--ext', 'ts');
  expect(onlyJs.code).toBe(0);
  const withTsx = run(join(dir, 'src'), '--ext', 'ts,tsx');
  expect(withTsx.code).toBe(1);
  expect(withTsx.out).toContain('App.tsx:1');
  expect(withTsx.out).not.toContain('ignored.js');
});

it('handles dangling and cyclic symlinks safely', () => {
  const dir = fixture({ 'src/App.tsx': 'export const ok = <Button />;' });
  const srcDir = join(dir, 'src');
  symlinkSync(join(srcDir, 'does-not-exist.tsx'), join(srcDir, 'dangling.tsx'));
  symlinkSync(srcDir, join(srcDir, 'loop'));
  const res = run(srcDir, '--app');
  expect(res.code).toBe(0);
});
