export const example = `const greetings = ['Hello', 'Halo', 'Bonjour']

function welcome(name, index = 0) {
  const hello = greetings[index % greetings.length]
  return \`\${hello}, \${name}!\`
}

console.log(welcome('Athena', 1))  // Halo, Athena!`;

export const palettes = [
  ['Iris', '#5f61fc', '#a595ff', '#ffafd5', '#ffd5a5', '#5741bd'],
  ['Lagoon', '#0d6693', '#5cdaca', '#c4f6c2', '#f6e68f', '#0d7398'],
  ['Flame', '#fa6451', '#ff9253', '#ffc47d', '#ffe6b1', '#cf3f76'],
  ['Orchid', '#6628ae', '#ba54ed', '#ee74bf', '#f9b8ab', '#522478'],
  ['Glacier', '#3974e2', '#4ec1fa', '#a8defa', '#97ebf7', '#2a49ad'],
  ['Rose', '#e25083', '#ffadba', '#ffe6d7', '#f8ebdd', '#c54699'],
  ['Graphite', '#31374f', '#656c86', '#a7aebb', '#e5e8ed', '#202339'],
  ['Transparent']
];

const mapping = {
  js:'js',jsx:'js',mjs:'js',cjs:'js',ts:'ts',tsx:'ts',py:'python',json:'json',
  html:'html',htm:'html',css:'css',sql:'sql',bash:'shell',sh:'shell',zsh:'shell'
};
export function syntax(filename, language) {
  const ext = filename.trim().split('.').pop().toLowerCase();
  return language === 'auto' ? (Object.hasOwn(mapping, ext) ? mapping[ext] : 'plain') : language;
}

export function pngName(filename) {
  const base = filename.trim().replace(/\.[\w-]+$/, '').replace(/[^\p{L}\p{N}_-]+/gu,'-').replace(/^-+|-+$/g,'');
  if (/^(con|prn|aux|nul|com[1-9]|lpt[1-9])$/i.test(base)) return base + '-snippet.png';
  return (base || 'snippet') + '.png';
}

const keywords = new Set(('const let var class def function return default export import from as async await new extends ' +
  'if else while for break continue try catch finally throw yield in of do switch case type interface public private ' +
  'static void pass lambda with is or not and elif except raise fn fi then done echo local select insert create ' +
  'update into table delete group order by join inner left right outer on where having limit values set distinct').split(' '));
const values = new Set(['true','false','none','null','undefined','this','self','number','string','boolean']);
const scanner = /[A-Za-z_$][\w$]*|(?:0x[\da-f]+|\d+(?:\.\d+)?)|\s+|[^\x00-\x7F]+|./iyu;

// Highlight tokens only. Code is never inserted into the page as markup or evaluated.
export function tokenize(line, language) {
  if (language === 'plain') return [{text:line, kind:'base'}];
  const tokens = [];
  const comment = ({python:'#',shell:'#',sql:'--',js:'//',ts:'//'})[language];
  let pos = 0;
  while (pos < line.length) {
    let text, kind = 'base';
    const char = line[pos];
    if (comment && line.startsWith(comment, pos)) {
      text = line.slice(pos);
      kind = 'comment';
    } else if (line.startsWith('/*',pos) || line.startsWith('<!--',pos)) {
      const end = char === '/' ? '*/' : '-->';
      const at = line.indexOf(end,pos + 2);
      text = line.slice(pos, at < 0 ? line.length : at + end.length);
      kind = 'comment';
    } else if (char === "'" || char === '"' || char === '`') {
      let i = pos + 1;
      while (i < line.length) {
        if (line[i] === '\\') i += 2;
        else if (line[i++] === char) break;
      }
      text = line.slice(pos,i);
      kind = 'string';
    } else {
      scanner.lastIndex = pos;
      text = scanner.exec(line)[0];
      const word = text.toLowerCase();
      if (keywords.has(word)) kind = 'keyword';
      else if (values.has(word) || /^\d/.test(text)) kind = 'value';
      else if (/^[\w$]/.test(text) && line[pos + text.length] === '(') kind = 'call';
      else if (language === 'html' && /[</]/.test(line[pos-1] || '')) kind = 'keyword';
      else if (language === 'css' && line[pos+text.length] === ':') kind = 'call';
      else if (/^[=+\-*/%:!<>?&|]$/.test(text)) kind = 'operator';
    }
    tokens.push({text,kind});
    pos += text.length;
  }
  return tokens;
}

// Preserve graphemes and indentation across soft wraps. Number original lines once.
export function layout(source, language, maxWidth, measure) {
  if (source.length > 12000) throw new Error('Select a shorter excerpt, up to 12,000 characters.');
  if (!source.trim()) throw new Error('Paste some code in the editor to create a preview.');
  const segmenter = typeof Intl.Segmenter === 'function'
    ? new Intl.Segmenter(undefined, {granularity:'grapheme'}) : null;
  const rows = [];
  const add = number => {
    if (rows.length >= 240) throw new Error('Too many rows. Shorten the snippet or increase the canvas width.');
    const row = {number, runs:[], width:0};
    rows.push(row);
    return row;
  };
  source.replace(/\r\n?/g,'\n').split('\n').forEach((line, index) => {
    let row = add(index + 1);
    for (const token of tokenize(line.replaceAll('\t','  '), language)) {
      const glyphs = segmenter ? segmenter.segment(token.text) : Array.from(token.text);
      for (const item of glyphs) {
        const glyph = item.segment ?? item;
        const width = measure(glyph);
        if (row.width && row.width + width > maxWidth) row = add(null);
        const last = row.runs.at(-1);
        if (last && last.kind === token.kind) last.text += glyph;
        else row.runs.push({text:glyph, kind:token.kind, offset:row.width});
        row.width += width;
      }
    }
  });
  return rows;
}
