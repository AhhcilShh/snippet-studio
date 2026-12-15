import {test} from 'node:test';
import assert from 'node:assert/strict';
import {example, tokenize, layout, pngName, syntax} from '../src/core.js';

const render = (code, width=100, lang='js') => layout(code,lang,width,()=>1);
const textOf = row => row.runs.map(run=>run.text).join('');

test('sample code remains unchanged through the renderer', () => {
  assert.equal(render(example).map(textOf).join('\n'), example);
});

test('auto-highlighting uses file extensions and allows manual overrides', () => {
  assert.equal(syntax('INDEX.PY','auto'),'python');
  assert.equal(syntax('demo.tsx','auto'),'ts');
  assert.equal(syntax('demo.zz','auto'),'plain');
  assert.equal(syntax('demo.js','plain'),'plain');
});

test('comment markers inside strings are literal', () => {
  const input = 'const link = "https://example.org" // site';
  const tokens = tokenize(input,'js');
  assert.equal(tokens.find(t=>t.kind==='string').text,'"https://example.org"');
  assert.equal(tokens.at(-1).text,'// site');
  assert.equal(tokenize('SELECT 1 -- ok','sql').at(-1).kind,'comment');
  assert.equal(tokenize('def hello(): # hi','python').at(-1).kind,'comment');
});

test('hostile-looking markup is preserved as inert text', () => {
  const code = '<script>alert(1)</script>';
  assert.equal(render(code, 100,'html').map(textOf).join(''),code);
});

test('soft wraps preserve blank lines, tabs, numbering, and whitespace', () => {
  const rows = render('abcdef\r\n\r\n\tx',3);
  assert.deepEqual(rows.map(textOf),['abc','def','','  x']);
  assert.deepEqual(rows.map(r=>r.number),[1,null,2,3]);
  assert.deepEqual(render('🔥🔥🔥',2).map(textOf),['🔥🔥','🔥']);
});

test('invalid sizes and empty input produce actionable errors', () => {
  assert.throws(()=>render('  '),/Paste/);
  assert.throws(()=>render('a'.repeat(12001)),/shorter/);
  assert.throws(()=>render('a\n'.repeat(240)),/rows/);
});

test('safe PNG names remove paths and retain non-English text', () => {
  assert.equal(pngName('../../template.js'), 'template.png');
  assert.equal(pngName('一 二.py'),'一-二.png');
  assert.equal(pngName(''), 'snippet.png');
  assert.equal(pngName('COM1.ts'), 'COM1-snippet.png');
});
