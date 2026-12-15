import {example, layout, palettes, syntax, pngName} from './core.js';

const $ = id => document.getElementById(id);
const canvas = $('canvas');
const ctx = canvas.getContext('2d');
const defaults = {theme:'dark', scale:2, palette:0};
const state = {...defaults};
const colors = {
  dark: {surface:'#191928',border:'#ffffff33',base:'#ececff',comment:'#99a1bf',keyword:'#cda5ff',
    string:'#95e7cc',call:'#8dcaff',value:'#ffc993',operator:'#ff95b8',muted:'#8c8dab',title:'#c4c5db'},
  light: {surface:'#fffefe',border:'#1f184211',base:'#1c2032',comment:'#60738e',keyword:'#752bbe',
    string:'#067758',call:'#175aab',value:'#a84206',operator:'#c52662',muted:'#85869a',title:'#565970'}
};

function paintBackground(context, index, w,h) {
  if (index === palettes.length - 1) return;
  const [,a,b,c,d,e] = palettes[index];
  context.save();
  context.scale(w,h);
  const base = context.createLinearGradient(0,0,1,.75);
  [a,b,c,d].forEach((color,i) => base.addColorStop(i/3,color));
  context.fillStyle = base;
  context.fillRect(0,0,1,1);
  function glow(x,y,r,color) {
    const g = context.createRadialGradient(x,y,0,x,y,r);
    g.addColorStop(0,color);
    g.addColorStop(1,color + '00');
    context.fillStyle = g;
    context.fillRect(0,0,1,1);
  }
  glow(.02,.94,.67,e);
  glow(.47,.95,.45,c);
  glow(.97,.08,.5,d);
  glow(.98,.95,.57,a);
  const sheen = context.createLinearGradient(.44,.3,.65,.72);
  sheen.addColorStop(0,'#ffffff00');
  sheen.addColorStop(.5,'#ffffff55');
  sheen.addColorStop(1,'#ffffff00');
  context.fillStyle = sheen;
  context.beginPath();
  context.moveTo(-.2,.78);
  context.bezierCurveTo(.19,1.55,.57,-.34,1.18,.11);
  context.lineTo(1.25,.4);
  context.bezierCurveTo(.74,-.16,.18,1.58,-.2,.9);
  context.fill();
  context.restore();
}

palettes.forEach(([name],i) => {
  const button = document.createElement('button');
  button.type = 'button';
  button.dataset.palette = i;
  button.title = name;
  button.setAttribute('aria-label', name);
  const swatch = document.createElement('canvas');
  swatch.width = 180;
  swatch.height = 112;
  paintBackground(swatch.getContext('2d'),i,180,112);
  button.append(swatch);
  $('presets').append(button);
});

function render() {
  const {theme, scale, palette} = state;
  const color = colors[theme];
  const text = $('code').value;
  const lines = text.split('\n').length;
  const padding = +$('padding').value;
  const width = +$('width').value;
  const size = +$('size').value;
  const header = $('header').checked;
  const numbers = $('numbers').checked;
  const font = size + 'px "SFMono-Regular", Consolas, "Liberation Mono", monospace';
  const language = syntax($('filename').value, $('language').value);

  $('selected').textContent = palettes[palette][0];
  $('pad-value').textContent = padding + ' px';
  $('size-value').textContent = size + ' px';
  $('width-value').textContent = width + ' px';
  $('line-count').textContent = (text ? lines : 0) + (text && lines === 1 ? ' line' : ' lines');
  for (const key of Object.keys(state)) {
    for (const b of document.querySelectorAll('[data-' + key + ']')) {
      b.setAttribute('aria-pressed', String(b.dataset[key] === String(state[key])));
    }
  }
  const inner = width - 2 * padding;
  const lineHeight = Math.round(size * 1.55);
  const top = header ? 65 : 30;
  const inset = 28;
  ctx.font = font;
  const gutter = numbers ? Math.ceil(ctx.measureText(String(lines)).width) + 23 : 0;
  const cache = new Map();
  const measure = glyph => {
    if (!cache.has(glyph)) cache.set(glyph,ctx.measureText(glyph).width);
    return cache.get(glyph);
  };

  try {
    const rows = layout(text, language, inner - 2 * inset - gutter, measure);
    const boxHeight = top + rows.length * lineHeight + 27;
    const height = boxHeight + padding * 2;
    if (height * scale > 8192 || height * width * scale ** 2 > 16000000) {
      throw new Error('This image is too tall. Reduce export scale, font size or the number of lines.');
    }
    canvas.width = width * scale;
    canvas.height = height * scale;
    ctx.scale(scale,scale);
    paintBackground(ctx,palette,width,height);
    ctx.translate(padding,padding);
    ctx.save();
    if (palette !== palettes.length - 1) {
      ctx.shadowColor = '#20183f59';
      ctx.shadowBlur = 32 * scale;
      ctx.shadowOffsetY = 14 * scale;
    }
    ctx.beginPath();
    ctx.roundRect(0,0,inner,boxHeight,15);
    ctx.fillStyle = color.surface;
    ctx.fill();
    ctx.restore();
    ctx.strokeStyle = color.border;
    ctx.stroke();
    ctx.textBaseline = 'middle';
    ctx.fontKerning = 'none';
    if (header) {
      ['#ff706e','#ffca65','#63d89b'].forEach((fill,i) => {
        ctx.beginPath();
        ctx.arc(inset + i*20,29,6,0,2*Math.PI);
        ctx.fillStyle = fill;
        ctx.fill();
      });
      ctx.font = '500 15px system-ui, sans-serif';
      ctx.fillStyle = color.title;
      ctx.textAlign = 'center';
      let filename = $('filename').value;
      if (ctx.measureText(filename).width > inner - 176) {
        const chars = Array.from(filename);
        while (chars.length && ctx.measureText(chars.join('') + '…').width > inner - 176) chars.pop();
        filename = chars.join('') + '…';
      }
      ctx.fillText(filename,inner/2,29);
    }
    ctx.font = font;
    rows.forEach(({number,runs}, i) => {
      const y = top + lineHeight * (i + .5);
      if (numbers && number) {
        ctx.textAlign = 'right';
        ctx.fillStyle = color.muted;
        ctx.fillText(String(number), inset + gutter - 23, y);
      }
      ctx.textAlign = 'left';
      for (const run of runs) {
        ctx.fillStyle = color[run.kind];
        ctx.fillText(run.text,inset + gutter + run.offset,y);
      }
    });
    $('dimensions').textContent = canvas.width + ' × ' + canvas.height + ' px';
    $('warning').hidden = true;
    canvas.hidden = false;
    $('export').disabled = $('copy').disabled = false;
  } catch (error) {
    $('warning').textContent = error.message;
    $('warning').hidden = false;
    $('dimensions').textContent = '';
    canvas.hidden = true;
    $('export').disabled = $('copy').disabled = true;
  }
}

let timeout;
function notify(text) {
  $('toast').textContent = text;
  clearTimeout(timeout);
  timeout = setTimeout(() => {$('toast').textContent = '';}, 4000);
}

function png() {
  return new Promise((resolve,reject) => canvas.toBlob(
    data => data ? resolve(data) : reject(new Error('Could not encode this image. Try a smaller scale.')),
    'image/png'));
}
$('export').onclick = async () => {
  try {
    const filename = pngName($('filename').value);
    const data = await png();
    const a = document.createElement('a');
    a.href = URL.createObjectURL(data);
    a.download = filename;
    document.body.append(a);
    a.click();
    a.remove();
    setTimeout(() => URL.revokeObjectURL(a.href),5000);
    notify('PNG ready for download.');
  } catch (error) {notify(error.message);}
};
$('copy').onclick = async () => {
  try {
    if (!navigator.clipboard?.write || !window.ClipboardItem) throw new Error();
    await navigator.clipboard.write([new ClipboardItem({'image/png': png()})]);
    notify('Image copied to clipboard.');
  } catch {
    notify('Image copying is unavailable here. Use Export PNG instead.');
  }
};
document.querySelector('main').addEventListener('input',render);
document.querySelector('.design').addEventListener('click',event => {
  const button = event.target.closest('button');
  if (!button) return;
  for (const key of Object.keys(state)) {
    if (key in button.dataset) state[key] = key === 'theme' ? button.dataset[key] : Number(button.dataset[key]);
  }
  if (button.id === 'reset') {
    Object.assign(state,defaults);
    for (const input of document.querySelectorAll('.design input')) {
      if (input.type === 'range') input.value = input.defaultValue;
      else input.checked = input.defaultChecked;
    }
  }
  render();
});
$('edit').onclick = () => {
  $('code').focus({preventScroll:true});
  $('code').scrollIntoView({block:'center'});
};
$('clear').onclick = () => {
  if ($('code').value && $('code').value !== example && !confirm('Clear your code?')) return;
  $('code').value = '';
  $('code').focus();
  render();
};
$('sample').onclick = () => {
  if ($('code').value && $('code').value !== example && !confirm('Replace your code with the example?')) return;
  $('code').value = example;
  $('filename').value = 'greeting.js';
  $('language').value = 'auto';
  render();
};
$('code').value = example;
render();
