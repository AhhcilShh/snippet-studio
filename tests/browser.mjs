import {chromium} from 'playwright';
import assert from 'node:assert/strict';
import {readFile} from 'node:fs/promises';

const browser = await chromium.launch({headless:true});
try {
  const page = await browser.newPage({viewport:{width:1440,height:960},acceptDownloads:true});
  const errors = [];
  page.on('pageerror', error=>errors.push(error.message));
  page.on('console', message=>{if (message.type() === 'error') errors.push(message.text());});
  await page.goto(process.env.TEST_URL || 'http://127.0.0.1:4173/');
  const code = page.getByRole('textbox',{name:'Source code'});
  const canvas = page.locator('#canvas');
  const button = name => page.getByRole('button',{name,exact:true});
  assert.match(await code.inputValue(),/welcome/);
  assert.equal(await canvas.getAttribute('width'),'1680');
  const original = await canvas.getAttribute('height');
  await page.getByLabel('File name').fill('hello.py');
  await code.fill('print("hello")\n# sample');
  assert.notEqual(await canvas.getAttribute('height'),original);
  await button('Light').click();
  await button('Lagoon').click();
  await button('3×').click();
  await page.getByLabel('Line numbers').uncheck();
  await page.getByLabel('Window header').uncheck();
  assert.equal(await canvas.getAttribute('width'),'2520');
  const pending = page.waitForEvent('download');
  await button('Export PNG').click();
  const download = await pending;
  assert.equal(download.suggestedFilename(),'hello.png');
  const bytes = await readFile(await download.path());
  assert.equal(bytes.subarray(0,8).toString('hex'),'89504e470d0a1a0a');
  assert.equal(bytes.readUInt32BE(16),2520);
  assert.equal(bytes.readUInt32BE(20),Number(await canvas.getAttribute('height')));
  await button('Transparent').click();
  assert.equal(await canvas.evaluate(el=>el.getContext('2d').getImageData(0,0,1,1).data[3]),0);
  await button('Reset').click();
  assert.equal(await canvas.getAttribute('width'),'1680');
  assert.match(await code.inputValue(),/print/);
  await code.fill('');
  assert.equal(await button('Export PNG').isEnabled(),false);
  await button('Load example').click();
  await button('Copy image').click();
  await page.locator('#toast').filter({hasText:/copied|unavailable/i}).waitFor();
  for (const width of [1440,900,768,390,320]) {
    await page.setViewportSize({width,height:840});
    assert.ok(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth + 1), 'Viewport overflow at ' + width);
    assert.ok((await canvas.boundingBox()).width > 280);
  }
  assert.deepEqual(errors,[]);
  console.log('Editor, syntax preview, PNG bytes, controls, copy handling and responsive layout passed.');
} finally {
  await browser.close();
}
